# SeatMatrix — System Design & Runtime Flows

This document details the runtime workflows, concurrency controls, guest-to-user cart claiming pipeline, and asynchronous integrations in **SeatMatrix**.

## 1. End-to-End Ticket Booking & Concurrency Pipeline

High-demand movie screenings create concurrent contention on popular seats. SeatMatrix prevents double-booking by combining **Redis atomic TTL locks** for temporary seat holds with **PostgreSQL ACID transactions** upon ZarinPal payment verification.

```mermaid
sequenceDiagram
    participant C as Customer / Guest
    participant API as Django API (/api/v1/)
    participant R as Redis (Locks & Cart)
    participant DB as PostgreSQL (<cinema_schema>)
    participant ZP as ZarinPal Gateway
    participant CW as Celery Worker & Beat
    participant KV as Kavenegar SMS

    C->>API: POST /api/v1/orders/hold-seats/ (Auth Cookie or X-Guest-Token)
    API->>DB: Verify ShowtimeSeats are not SOLD
    API->>R: SET lock:showtime:{id}:seat:{id} owner_id NX EX 600
    R-->>API: Lock Granted (10-min TTL)
    API-->>C: 200 OK (Status: RESERVED_BY_ME)

    opt Guest Logs In Before Checkout
        C->>API: POST /api/v1/accounts/login/ (with X-Guest-Token)
        API->>R: Reassign guest Redis seat locks to authenticated User ID
        API-->>C: 200 OK (HttpOnly JWT Cookies + Claimed Cart)
    end

    C->>API: POST /api/v1/orders/checkout/ (optional coupon_code)
    API->>DB: Evaluate Coupon / DiscountRule & create PENDING Order + Tickets
    API-->>C: Order Summary (order_number, final_amount)

    C->>API: POST /api/v1/payments/request/ (order_number)
    API->>ZP: Request Payment Authority
    ZP-->>API: Authority & Gateway Redirect URL
    API->>DB: Create PENDING Transaction audit record
    API-->>C: ZarinPal Payment URL

    alt ZarinPal Callback Verified
        C->>API: GET /api/v1/payments/callback/ (Authority, Status=OK)
        API->>ZP: Verify Transaction with ZarinPal
        API->>DB: Atomic Tx: Transaction -> SUCCESS, Order -> PAID, ShowtimeSeats -> SOLD
        API->>R: Release temporary Redis locks
        API->>CW: Enqueue ticket confirmation task
        CW->>KV: Send ticket SMS & log SMSLog + InAppNotification
    else Payment Cancelled / TTL Expired
        R-->>R: Redis lock auto-expires via TTL (seats return to AVAILABLE)
        CW->>DB: Celery Beat task marks stale PENDING orders as CANCELLED
    end
```

### Seat State Resolution (`GET /api/v1/orders/showtimes/{id}/seats/`)
When rendering a live seat map, the API merges durable PostgreSQL states with active Redis lock keys:
- **`SOLD`:** Committed in PostgreSQL (`ShowtimeSeat.status == "SOLD"`).
- **`RESERVED_BY_ME`:** Locked in Redis by the requesting user's `user.id` or matching `X-Guest-Token`.
- **`RESERVED`:** Locked in Redis by another active session.
- **`AVAILABLE`:** Not `SOLD` in PostgreSQL and no active lock key in Redis.

## 2. Guest Cart & Post-Login Claiming (`X-Guest-Token`)

- Unauthenticated visitors receive or supply an `X-Guest-Token` header when holding seats in Redis.
- Upon logging in via Email, Username, or Phone OTP, the cart-claiming service transfers ownership of active Redis seat locks from the guest token to the authenticated `User` account seamlessly before checkout.

## 3. Promotions & Pricing Engine (`promotions`)

During checkout (`POST /api/v1/orders/checkout/`), SeatMatrix calculates `total_amount`, `discount_amount`, and `final_amount` inside the active tenant schema:
- **Coupons (`Coupon`):** Validates tenant scope, active date window, maximum usage limit, percentage discount, and maximum discount cap.
- **Automatic Rules (`DiscountRule`):** Evaluates active weekday or schedule-based promotional rules when applicable.

## 4. Asynchronous Workers, Search & AI Discovery

- **Celery Worker & Celery Beat (`core/celery.py`):**
  - Dispatches Kavenegar SMS confirmations (`SMSLog`) and creates `InAppNotification` records after successful ZarinPal payment verification.
  - Periodically cancels expired `PENDING` orders via Celery Beat schedules.
- **Elasticsearch Sync (`cinemas`):** Django post-save/post-delete signals keep the shared movie index synchronized with PostgreSQL, falling back automatically to ORM queries if Elasticsearch is unavailable.
- **MinIO Media Pipeline:** Branch covers, hall photos, and movie posters stream directly to the `cinema-media` S3 bucket via `django-storages`, keeping application containers stateless.