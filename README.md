# SeatMatrix — Multi-Tenant Cinema & Real-Time Ticketing Platform

A production-ready, multi-tenant cinema management and ticket booking backend built with **Django**, **Django REST Framework**, **PostgreSQL (`django-tenants`)**, **Redis**, **Celery**, **MinIO**, and **Elasticsearch**.

![Python](https://img.shields.io/badge/Python-3.11+-3776AB?logo=python&logoColor=white)
![Django](https://img.shields.io/badge/Django-5-092E20?logo=django&logoColor=white)
![DRF](https://img.shields.io/badge/DRF-REST_API-A30000)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-4169E1?logo=postgresql&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-7-DC382D?logo=redis&logoColor=white)
![MinIO](https://img.shields.io/badge/MinIO-S3_Storage-C72E49?logo=minio&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)

## End-to-End Demo (User Booking Flow)

<!-- Drag and drop your 30–50s .mp4 screen recording directly here in GitHub's editor -->
> **Demo Walkthrough (~45s):** User Login → Browsing Cinemas & Branches → Selecting Movie & Showtime → Real-Time Seat Map & Redis Seat Hold → Coupon Validation & Checkout → Viewing Issued Tickets in Customer Profile.

*(Replace this line by dragging your `.mp4` video file directly into GitHub's README editor to embed the native player.)*

## Core Architecture & Engineering Highlights

- **Schema-Isolated Multi-Tenancy:** Powered by `django-tenants` on PostgreSQL, isolating each cinema brand's branches, halls, showtimes, staff, and orders in dedicated database schemas.
- **Distributed Seat Locking (Concurrency Control):** Uses Redis atomic locks to hold selected seats during checkout (`AVAILABLE` → `RESERVED` → `SOLD`), preventing double-booking under concurrent requests.
- **Role-Based Access Control (RBAC):** Granular permissions separating **Tenant Managers**, **Branch Admins** (scoped to assigned branches and shifts), and **Customers**.
- **S3-Compatible Object Storage:** Media assets (branch covers, hall photos, movie posters, and galleries) are stored in **MinIO** via `django-storages` with automated bucket provisioning (`minio-init`) in Docker.
- **Asynchronous Background Tasks:** **Celery + Redis** handle periodic expiration of unpaid seat reservations and background notifications.
- **Full-Text Search:** Integrated **Elasticsearch** for fast movie and showtime discovery.
- **Interactive API Docs:** OpenAPI / Swagger UI exposed at `/api/docs/swagger/`.

## Tech Stack

- **Backend:** Python, Django, Django REST Framework, `django-tenants`
- **Database & Cache:** PostgreSQL 15, Redis 7
- **Async Workers:** Celery Worker & Celery Beat
- **Storage & Search:** MinIO (S3-compatible), Elasticsearch 8
- **Infrastructure:** Docker & Docker Compose

## Quick Start (Docker Compose)

### 1. Clone & Configure Environment

```bash
git clone [https://github.com/mahdi-nabikhan/SeatMatrix.git](https://github.com/mahdi-nabikhan/SeatMatrix.git)
cd SeatMatrix
```

Create a `.env` file in the root directory with your database, Redis, secret key, and MinIO credentials (`AWS_STORAGE_BUCKET_NAME=cinema-media`, `AWS_S3_ENDPOINT_URL=http://minio:9000`).

### 2. Build & Start Services

```bash
docker compose up -d --build
```

This starts:
- **Django API:** `http://localhost:8088` (Swagger: `http://localhost:8088/api/docs/swagger/`)
- **PostgreSQL:** `localhost:5455`
- **Redis:** `localhost:6379`
- **MinIO API / Console:** `http://localhost:9000` / `http://localhost:9001` (auto-creates public `cinema-media` bucket)
- **Elasticsearch:** `http://localhost:9201`
- **Celery Worker & Beat**

### 3. Run Migrations

```bash
docker exec -it seatmatrix_django python manage.py migrate_schemas --shared
docker exec -it seatmatrix_django python manage.py migrate_schemas
```

## Key API Endpoints

| Domain | Endpoint Prefix | Description |
| :--- | :--- | :--- |
| **Auth** | `/api/v1/accounts/` | Registration, login, JWT/session auth check |
| **Operations** | `/api/v1/operations/` | Branches, halls, bulk seat layout builder, showtimes |
| **Orders & Seats** | `/api/v1/orders/` | Live seat map, Redis seat hold, coupon checkout, tickets |
| **Customer Profile** | `/api/v1/profiles/customer/` | Customer registration, profile management, order history |
| **Docs** | `/api/docs/swagger/` | Interactive Swagger API documentation |

## Frontend Repository

- **React + TypeScript + Tailwind SPA:** [SeatMatrix Frontend](https://github.com/mahdi-nabikhan/SeatMatrix-frontend)