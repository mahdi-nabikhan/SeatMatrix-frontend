import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Armchair,
  Building2,
  Crown,
  DoorOpen,
  ImagePlus,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Power,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useAuthUser } from "@/features/auth/hooks/hook";
import {
  HALL_TYPES,
  type DashboardBranch,
  type DashboardHall,
  type HallType,
} from "@/features/dashboard/operationsApi";
import {
  useBranchAdmins,
  useBranchHalls,
  useBulkCreateSeats,
  useCreateBranch,
  useCreateHall,
  useDashboardBranches,
  useDeactivateBranch,
  useDeactivateHall,
  useDeleteSeat,
  useHallSeats,
  useRegisterBranchAdmin,
  useRemoveBranchAdmin,
  useToggleSeatVip,
  useUpdateBranch,
  useUpdateHall,
} from "@/features/dashboard/operationsHooks";

type BranchSubTab = "halls" | "settings" | "admins";

export function DashboardBranchesPage() {
  const { data: user } = useAuthUser();
  const isManager = Boolean(user?.is_tenant_manager);
  const managedBranchIds = user?.managed_branch_ids ?? [];

  const { data: allBranches = [], isLoading } = useDashboardBranches();

  const visibleBranches = useMemo(() => {
    if (isManager) return allBranches;
    return allBranches.filter((b) => managedBranchIds.includes(b.id));
  }, [allBranches, isManager, managedBranchIds]);

  const [selectedBranchId, setSelectedBranchId] = useState<number | null>(null);
  const [showCreateBranch, setShowCreateBranch] = useState(false);
  const [subTab, setSubTab] = useState<BranchSubTab>("halls");

  useEffect(() => {
    if (visibleBranches.length === 0) {
      setSelectedBranchId(null);
      return;
    }
    const stillExists = visibleBranches.some((b) => b.id === selectedBranchId);
    if (!stillExists) {
      setSelectedBranchId(visibleBranches[0].id);
    }
  }, [visibleBranches, selectedBranchId]);

  const selectedBranch = visibleBranches.find((b) => b.id === selectedBranchId) ?? null;

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-text-primary">
            {isManager ? "مدیریت شعبه‌ها و سالن‌ها" : "شعبه‌های تحت مدیریت شما"}
          </h2>
          <p className="text-xs text-text-secondary">
            {isManager
              ? "شعبه‌ها، سالن‌ها، چیدمان صندلی‌ها و ادمین‌های هر شعبه را مدیریت کنید."
              : "می‌توانید سالن‌ها، صندلی‌ها و تنظیمات شعبه‌های اختصاص‌داده‌شده به خود را ویرایش کنید."}
          </p>
        </div>

        {isManager && (
          <Button size="sm" onClick={() => setShowCreateBranch((v) => !v)}>
            <Plus className="h-4 w-4" />
            <span>{showCreateBranch ? "بستن فرم" : "ثبت شعبه جدید"}</span>
          </Button>
        )}
      </div>

      {/* Create Branch Form (Manager Only) */}
      {isManager && showCreateBranch && (
        <CreateBranchForm onSuccess={() => setShowCreateBranch(false)} />
      )}

      {/* Branch Selector */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="h-24 animate-pulse rounded-2xl bg-bg-surface" />
          ))}
        </div>
      ) : visibleBranches.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-subtle bg-bg-surface/60 px-6 py-12 text-center">
          <Building2 className="mx-auto mb-3 h-9 w-9 text-text-secondary/50" />
          <p className="text-sm font-bold text-text-primary">
            {isManager ? "هنوز شعبه‌ای ثبت نشده است." : "هنوز شعبه‌ای به شما اختصاص داده نشده است."}
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {visibleBranches.map((branch) => {
              const isSelected = branch.id === selectedBranchId;
              return (
                <button
                  key={branch.id}
                  type="button"
                  onClick={() => setSelectedBranchId(branch.id)}
                  className={`rounded-2xl border p-4 text-right transition-all ${
                    isSelected
                      ? "border-primary bg-primary/10"
                      : "border-border-subtle bg-bg-surface hover:border-primary/40"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-extrabold text-text-primary">
                      {branch.branch_name}
                    </span>
                    <span
                      className={`shrink-0 rounded-md px-2 py-0.5 text-[10px] font-bold ${
                        branch.is_active
                          ? "bg-emerald-500/15 text-emerald-400"
                          : "bg-zinc-500/20 text-text-secondary"
                      }`}
                    >
                      {branch.is_active ? "فعال" : "غیرفعال"}
                    </span>
                  </div>
                  {(branch.province || branch.city) && (
                    <p className="mt-2 inline-flex items-center gap-1 text-xs text-text-secondary">
                      <MapPin className="h-3.5 w-3.5 text-primary" />
                      {[branch.province, branch.city].filter(Boolean).join("، ")}
                    </p>
                  )}
                </button>
              );
            })}
          </div>

          {/* Selected Branch Workspace */}
          {selectedBranch && (
            <div className="space-y-5 rounded-2xl border border-border-subtle bg-bg-surface p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
                <div className="flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-primary" />
                  <h3 className="text-base font-extrabold text-text-primary">
                    {selectedBranch.branch_name}
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSubTab("halls")}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-colors ${
                      subTab === "halls"
                        ? "bg-primary text-white"
                        : "bg-bg-main text-text-secondary hover:text-text-primary"
                    }`}
                  >
                    <DoorOpen className="h-3.5 w-3.5" />
                    <span>سالن‌ها و صندلی‌ها</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSubTab("settings")}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-colors ${
                      subTab === "settings"
                        ? "bg-primary text-white"
                        : "bg-bg-main text-text-secondary hover:text-text-primary"
                    }`}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>ویرایش شعبه</span>
                  </button>

                  {isManager && (
                    <button
                      type="button"
                      onClick={() => setSubTab("admins")}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-colors ${
                        subTab === "admins"
                          ? "bg-primary text-white"
                          : "bg-bg-main text-text-secondary hover:text-text-primary"
                      }`}
                    >
                      <Users className="h-3.5 w-3.5" />
                      <span>ادمین‌های شعبه</span>
                    </button>
                  )}
                </div>
              </div>

              {subTab === "halls" && <BranchHallsSection branchId={selectedBranch.id} />}
              {subTab === "settings" && (
                <BranchSettingsSection branch={selectedBranch} isManager={isManager} />
              )}
              {subTab === "admins" && isManager && (
                <BranchAdminsSection branchId={selectedBranch.id} />
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

/* ==================== 1. Create Branch Form ==================== */

function CreateBranchForm({ onSuccess }: { onSuccess: () => void }) {
  const createBranch = useCreateBranch();
  const [branchName, setBranchName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [province, setProvince] = useState("");
  const [city, setCity] = useState("");
  const [fullAddress, setFullAddress] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [facilitiesRaw, setFacilitiesRaw] = useState("");
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);

  useEffect(() => {
    if (!coverFile) {
      setCoverPreview(null);
      return;
    }
    const url = URL.createObjectURL(coverFile);
    setCoverPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [coverFile]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const facilities = facilitiesRaw
      .split("،")
      .flatMap((s) => s.split(","))
      .map((s) => s.trim())
      .filter(Boolean);

    createBranch.mutate(
      {
        branch_name: branchName.trim(),
        phone_number: phoneNumber.trim() || undefined,
        facilities,
        cover_image: coverFile,
        address: {
          province: province.trim(),
          city: city.trim(),
          full_address: fullAddress.trim(),
          postal_code: postalCode.trim() || undefined,
        },
      },
      {
        onSuccess: () => {
          setBranchName("");
          setPhoneNumber("");
          setProvince("");
          setCity("");
          setFullAddress("");
          setPostalCode("");
          setFacilitiesRaw("");
          setCoverFile(null);
          onSuccess();
        },
      }
    );
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-primary/30 bg-bg-surface p-5"
    >
      <h3 className="mb-4 text-sm font-bold text-text-primary">ثبت شعبه جدید</h3>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs text-text-secondary">نام شعبه *</label>
          <Input
            required
            placeholder="مثلاً: شعبه ونک"
            value={branchName}
            onChange={(e) => setBranchName(e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-text-secondary">تلفن شعبه</label>
          <Input
            dir="ltr"
            placeholder="02188001122"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-text-secondary">امکانات (با ویرگول جدا کنید)</label>
          <Input
            placeholder="پارکینگ، کافی‌شاپ، بوفه"
            value={facilitiesRaw}
            onChange={(e) => setFacilitiesRaw(e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-text-secondary">استان *</label>
          <Input required value={province} onChange={(e) => setProvince(e.target.value)} />
        </div>
        <div>
          <label className="mb-1 block text-xs text-text-secondary">شهر *</label>
          <Input required value={city} onChange={(e) => setCity(e.target.value)} />
        </div>
        <div>
          <label className="mb-1 block text-xs text-text-secondary">کد پستی</label>
          <Input dir="ltr" value={postalCode} onChange={(e) => setPostalCode(e.target.value)} />
        </div>
        <div className="sm:col-span-2 lg:col-span-3">
          <label className="mb-1 block text-xs text-text-secondary">آدرس کامل *</label>
          <Input required value={fullAddress} onChange={(e) => setFullAddress(e.target.value)} />
        </div>

        {/* Cover Image Upload */}
        <div className="sm:col-span-2 lg:col-span-3">
          <label className="mb-1.5 block text-xs text-text-secondary">تصویر کاور شعبه (اختیاری)</label>
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-border-subtle bg-bg-main px-4 py-2.5 text-xs font-bold text-text-secondary transition-colors hover:border-primary hover:text-primary">
              <ImagePlus className="h-4 w-4" />
              <span>{coverFile ? coverFile.name : "انتخاب تصویر شعبه"}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setCoverFile(e.target.files?.[0] ?? null)}
              />
            </label>

            {coverPreview && (
              <div className="relative h-14 w-24 overflow-hidden rounded-xl border border-border-subtle">
                <img src={coverPreview} alt="پیش‌نمایش" className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => setCoverFile(null)}
                  className="absolute left-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-white hover:bg-red-500"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-4 flex justify-end">
        <Button type="submit" disabled={createBranch.isPending}>
          {createBranch.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>ذخیره شعبه</span>
        </Button>
      </div>
    </form>
  );
}

/* ==================== 2. Branch Settings ==================== */

function BranchSettingsSection({
  branch,
  isManager,
}: {
  branch: DashboardBranch;
  isManager: boolean;
}) {
  const updateBranch = useUpdateBranch();
  const deactivateBranch = useDeactivateBranch();

  const [branchName, setBranchName] = useState(branch.branch_name);
  const [phoneNumber, setPhoneNumber] = useState(branch.phone_number ?? "");
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);

  useEffect(() => {
    setBranchName(branch.branch_name);
    setPhoneNumber(branch.phone_number ?? "");
    setCoverFile(null);
  }, [branch]);

  useEffect(() => {
    if (!coverFile) {
      setCoverPreview(null);
      return;
    }
    const url = URL.createObjectURL(coverFile);
    setCoverPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [coverFile]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    updateBranch.mutate(
      {
        id: branch.id,
        payload: {
          branch_name: branchName.trim(),
          phone_number: phoneNumber.trim(),
          cover_image: coverFile,
        },
      },
      {
        onSuccess: () => setCoverFile(null),
      }
    );
  };

  const displayImage = coverPreview ?? branch.cover_image ?? null;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs text-text-secondary">نام شعبه *</label>
          <Input required value={branchName} onChange={(e) => setBranchName(e.target.value)} />
        </div>
        <div>
          <label className="mb-1 block text-xs text-text-secondary">شماره تماس</label>
          <Input dir="ltr" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs text-text-secondary">تصویر کاور شعبه</label>
        <div className="flex flex-wrap items-center gap-4">
          {displayImage && (
            <div className="relative h-20 w-36 overflow-hidden rounded-xl border border-border-subtle bg-bg-main">
              <img
                src={displayImage}
                alt={branch.branch_name}
                className="h-full w-full object-cover"
              />
              {coverFile && (
                <button
                  type="button"
                  onClick={() => setCoverFile(null)}
                  className="absolute left-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-white hover:bg-red-500"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          )}

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-border-subtle bg-bg-main px-4 py-2.5 text-xs font-bold text-text-secondary transition-colors hover:border-primary hover:text-primary">
            <ImagePlus className="h-4 w-4" />
            <span>{coverFile ? coverFile.name : "تغییر / آپلود تصویر کاور"}</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => setCoverFile(e.target.files?.[0] ?? null)}
            />
          </label>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        {isManager ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={deactivateBranch.isPending}
            onClick={() => {
              if (window.confirm(`شعبه «${branch.branch_name}» غیرفعال شود؟`)) {
                deactivateBranch.mutate(branch.id);
              }
            }}
            className="text-red-400 hover:bg-red-500/10 hover:text-red-400"
          >
            <Trash2 className="h-4 w-4" />
            <span>غیرفعال‌سازی شعبه</span>
          </Button>
        ) : (
          <span />
        )}

        <Button type="submit" disabled={updateBranch.isPending}>
          {updateBranch.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>ذخیره تغییرات</span>
        </Button>
      </div>
    </form>
  );
}

/* ==================== 3. Halls & Seat Layout ==================== */

function BranchHallsSection({ branchId }: { branchId: number }) {
  const { data: halls = [], isLoading } = useBranchHalls(branchId);
  const createHall = useCreateHall(branchId);
  const updateHall = useUpdateHall(branchId);
  const deactivateHall = useDeactivateHall(branchId);

  const [name, setName] = useState("");
  const [hallType, setHallType] = useState<HallType>("STANDARD");
  const [capacity, setCapacity] = useState("60");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [selectedHall, setSelectedHall] = useState<DashboardHall | null>(null);

  useEffect(() => {
    setSelectedHall(null);
  }, [branchId]);

  useEffect(() => {
    if (!imageFile) {
      setImagePreview(null);
      return;
    }
    const url = URL.createObjectURL(imageFile);
    setImagePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  const handleCreateHall = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    createHall.mutate(
      {
        name: name.trim(),
        hall_type: hallType,
        capacity: Number(capacity) || 50,
        is_active: true,
        image: imageFile,
      },
      {
        onSuccess: () => {
          setName("");
          setHallType("STANDARD");
          setCapacity("60");
          setImageFile(null);
        },
      }
    );
  };

  return (
    <div className="space-y-6">
      {/* Add Hall Form */}
      <form
        onSubmit={handleCreateHall}
        className="space-y-3 rounded-xl border border-border-subtle bg-bg-main p-4"
      >
        <p className="text-xs font-bold text-text-primary">افزودن سالن جدید به این شعبه</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <Input
            required
            placeholder="نام سالن (مثلاً سالن ۱)"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <select
            value={hallType}
            onChange={(e) => setHallType(e.target.value as HallType)}
            className="w-full rounded-xl border border-border-subtle bg-bg-surface px-3 py-2.5 text-sm text-text-primary focus:border-primary focus:outline-none"
          >
            {HALL_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
          <Input
            required
            type="number"
            min={1}
            placeholder="ظرفیت کل صندلی"
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
          />
          <Button type="submit" disabled={createHall.isPending}>
            {createHall.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            <span>افزودن سالن</span>
          </Button>
        </div>

        {/* Hall Image Upload */}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-border-subtle bg-bg-surface px-3.5 py-2 text-xs font-bold text-text-secondary transition-colors hover:border-primary hover:text-primary">
            <ImagePlus className="h-4 w-4" />
            <span>{imageFile ? imageFile.name : "تصویر سالن (اختیاری)"}</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
            />
          </label>

          {imagePreview && (
            <div className="relative h-12 w-20 overflow-hidden rounded-lg border border-border-subtle">
              <img src={imagePreview} alt="پیش‌نمایش سالن" className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => setImageFile(null)}
                className="absolute left-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-black/70 text-white hover:bg-red-500"
              >
                <X className="h-2.5 w-2.5" />
              </button>
            </div>
          )}
        </div>
      </form>

      {/* Halls List */}
      {isLoading ? (
        <div className="space-y-2">
          <div className="h-16 animate-pulse rounded-xl bg-bg-main" />
          <div className="h-16 animate-pulse rounded-xl bg-bg-main" />
        </div>
      ) : halls.length === 0 ? (
        <p className="py-6 text-center text-xs text-text-secondary">
          هنوز سالنی برای این شعبه ثبت نشده است.
        </p>
      ) : (
        <div className="space-y-3">
          {halls.map((hall) => {
            const isExpanded = selectedHall?.id === hall.id;
            return (
              <div
                key={hall.id}
                className="rounded-xl border border-border-subtle bg-bg-main p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {hall.image ? (
                      <img
                        src={hall.image}
                        alt={hall.name}
                        className="h-12 w-16 shrink-0 rounded-lg border border-border-subtle object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-lg border border-border-subtle bg-bg-surface text-text-secondary/40">
                        <DoorOpen className="h-5 w-5" />
                      </div>
                    )}

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-text-primary">{hall.name}</span>
                        <span className="rounded-md bg-primary/15 px-2 py-0.5 text-[11px] font-bold text-primary">
                          {hall.hall_type_display ?? hall.hall_type}
                        </span>
                        <span
                          className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                            hall.is_active
                              ? "bg-emerald-500/15 text-emerald-400"
                              : "bg-zinc-500/20 text-text-secondary"
                          }`}
                        >
                          {hall.is_active ? "فعال" : "غیرفعال"}
                        </span>
                      </div>
                      <p className="text-xs text-text-secondary tabular-nums">
                        ظرفیت: {hall.capacity} صندلی
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <label
                      title="تغییر تصویر سالن"
                      className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-border-subtle bg-bg-surface px-3 text-xs font-bold text-text-secondary transition-colors hover:border-primary hover:text-primary"
                    >
                      <ImagePlus className="h-3.5 w-3.5" />
                      <span>{hall.image ? "تغییر عکس" : "افزودن عکس"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={updateHall.isPending}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          updateHall.mutate({
                            hallId: hall.id,
                            payload: { image: file },
                          });
                          e.target.value = "";
                        }}
                      />
                    </label>

                    <Button
                      type="button"
                      size="sm"
                      variant={isExpanded ? "primary" : "ghost"}
                      onClick={() => setSelectedHall(isExpanded ? null : hall)}
                    >
                      <Armchair className="h-3.5 w-3.5" />
                      <span>{isExpanded ? "بستن چیدمان صندلی" : "مدیریت صندلی‌ها"}</span>
                    </Button>

                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      disabled={updateHall.isPending}
                      onClick={() =>
                        updateHall.mutate({
                          hallId: hall.id,
                          payload: { is_active: !hall.is_active },
                        })
                      }
                    >
                      <Power className="h-3.5 w-3.5" />
                      <span>{hall.is_active ? "غیرفعال" : "فعال"}</span>
                    </Button>

                    <button
                      type="button"
                      disabled={deactivateHall.isPending}
                      onClick={() => deactivateHall.mutate(hall.id)}
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-border-subtle text-text-secondary hover:border-red-500/40 hover:text-red-400"
                      title="غیرفعال‌سازی سالن"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {isExpanded && <HallSeatsManager hall={hall} />}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function HallSeatsManager({ hall }: { hall: DashboardHall }) {
  const { data: seats = [], isLoading } = useHallSeats(hall.id);
  const bulkCreate = useBulkCreateSeats(hall.id);
  const toggleVip = useToggleSeatVip(hall.id);
  const deleteSeat = useDeleteSeat(hall.id);

  const [rowsRaw, setRowsRaw] = useState("A,B,C,D");
  const [seatsPerRow, setSeatsPerRow] = useState("10");
  const [vipRowsRaw, setVipRowsRaw] = useState("A");

  const rowsMap = useMemo(() => {
    const map = new Map<string, typeof seats>();
    for (const seat of seats) {
      const list = map.get(seat.row_label) ?? [];
      list.push(seat);
      map.set(seat.row_label, list);
    }
    return Array.from(map.entries());
  }, [seats]);

  const handleBulkSubmit = (e: FormEvent) => {
    e.preventDefault();
    const rows = rowsRaw
      .split(",")
      .map((r) => r.trim().toUpperCase())
      .filter(Boolean);
    const vipRows = vipRowsRaw
      .split(",")
      .map((r) => r.trim().toUpperCase())
      .filter(Boolean);

    if (rows.length === 0) return;

    bulkCreate.mutate({
      hall: hall.id,
      rows,
      seats_per_row: Number(seatsPerRow) || 8,
      vip_rows: vipRows,
    });
  };

  return (
    <div className="mt-4 space-y-4 border-t border-border-subtle pt-4">
      {/* Bulk Generator */}
      <form
        onSubmit={handleBulkSubmit}
        className="grid grid-cols-1 gap-3 rounded-xl border border-border-subtle bg-bg-surface p-3.5 sm:grid-cols-4"
      >
        <div>
          <label className="mb-1 block text-[11px] text-text-secondary">
            ردیف‌ها (با ویرگول، انگلیسی)
          </label>
          <Input
            required
            dir="ltr"
            placeholder="A,B,C,D"
            value={rowsRaw}
            onChange={(e) => setRowsRaw(e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] text-text-secondary">تعداد صندلی در هر ردیف</label>
          <Input
            required
            type="number"
            min={1}
            value={seatsPerRow}
            onChange={(e) => setSeatsPerRow(e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] text-text-secondary">ردیف‌های VIP (اختیاری)</label>
          <Input
            dir="ltr"
            placeholder="A,B"
            value={vipRowsRaw}
            onChange={(e) => setVipRowsRaw(e.target.value)}
          />
        </div>
        <div className="flex items-end">
          <Button type="submit" size="sm" className="w-full" disabled={bulkCreate.isPending}>
            {bulkCreate.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            <span>ساخت دسته‌جمعی</span>
          </Button>
        </div>
      </form>

      {/* Visual Seat Grid */}
      <div className="flex items-center justify-between text-xs text-text-secondary">
        <span className="tabular-nums">
          صندلی‌های ثبت‌شده: {seats.length} از {hall.capacity}
        </span>
        <span>کلیک روی صندلی = تغییر وضعیت VIP</span>
      </div>

      {isLoading ? (
        <div className="h-24 animate-pulse rounded-xl bg-bg-surface" />
      ) : rowsMap.length === 0 ? (
        <p className="py-4 text-center text-xs text-text-secondary">
          هنوز صندلی ثبت نشده؛ از فرم بالا به صورت دسته‌جمعی بسازید.
        </p>
      ) : (
        <div className="space-y-2 overflow-x-auto rounded-xl border border-border-subtle bg-bg-surface p-4">
          {rowsMap.map(([rowLabel, rowSeats]) => (
            <div key={rowLabel} className="flex items-center gap-2">
              <span className="w-7 shrink-0 text-center font-mono text-xs font-bold text-text-secondary">
                {rowLabel}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {rowSeats.map((seat) => (
                  <div key={seat.id} className="group relative">
                    <button
                      type="button"
                      onClick={() =>
                        toggleVip.mutate({ seatId: seat.id, isVip: !seat.is_vip })
                      }
                      title={`${seat.row_label}${seat.seat_number} ${seat.is_vip ? "(VIP)" : "(عادی)"}`}
                      className={`flex h-8 w-9 items-center justify-center gap-0.5 rounded-lg border font-mono text-[11px] font-bold transition-colors ${
                        seat.is_vip
                          ? "border-amber-400/60 bg-amber-500/15 text-amber-400"
                          : "border-border-subtle bg-bg-main text-text-primary hover:border-primary/60"
                      }`}
                    >
                      {seat.is_vip && <Crown className="h-2.5 w-2.5" />}
                      {seat.seat_number}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteSeat.mutate(seat.id)}
                      title="حذف صندلی"
                      className="absolute -left-1 -top-1 hidden h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] text-white group-hover:flex"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ==================== 4. Branch Admins (Manager Only) ==================== */

function BranchAdminsSection({ branchId }: { branchId: number }) {
  const { data: admins = [], isLoading } = useBranchAdmins(branchId, true);
  const registerAdmin = useRegisterBranchAdmin(branchId);
  const removeAdmin = useRemoveBranchAdmin(branchId);

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [shift, setShift] = useState("MORNING");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    registerAdmin.mutate(
      {
        username: username.trim(),
        email: email.trim(),
        phone_number: phoneNumber.trim(),
        password,
        shift,
      },
      {
        onSuccess: () => {
          setUsername("");
          setEmail("");
          setPhoneNumber("");
          setPassword("");
          setShift("MORNING");
        },
      }
    );
  };

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-border-subtle bg-bg-main p-4"
      >
        <div className="mb-3 flex items-center gap-2">
          <UserPlus className="h-4 w-4 text-primary" />
          <span className="text-xs font-bold text-text-primary">تعریف ادمین جدید برای این شعبه</span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Input
            required
            dir="ltr"
            placeholder="نام کاربری (username)"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <Input
            required
            type="email"
            dir="ltr"
            placeholder="ایمیل"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input
            required
            dir="ltr"
            placeholder="شماره موبایل (مثلاً +98912...)"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
          />
          <Input
            required
            type="password"
            minLength={8}
            dir="ltr"
            placeholder="رمز عبور (حداقل ۸ کاراکتر)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <select
            value={shift}
            onChange={(e) => setShift(e.target.value)}
            className="w-full rounded-xl border border-border-subtle bg-bg-surface px-3 py-2.5 text-sm text-text-primary focus:border-primary focus:outline-none"
          >
            <option value="MORNING">شیفت صبح (MORNING)</option>
            <option value="EVENING">شیفت عصر (EVENING)</option>
            <option value="NIGHT">شیفت شب (NIGHT)</option>
          </select>
          <Button type="submit" disabled={registerAdmin.isPending}>
            {registerAdmin.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <UserPlus className="h-4 w-4" />
            )}
            <span>ثبت ادمین</span>
          </Button>
        </div>
      </form>

      {isLoading ? (
        <div className="h-16 animate-pulse rounded-xl bg-bg-main" />
      ) : admins.length === 0 ? (
        <p className="py-6 text-center text-xs text-text-secondary">
          هنوز ادمینی برای این شعبه ثبت نشده است.
        </p>
      ) : (
        <div className="space-y-2.5">
          {admins.map((admin) => {
            const displayUsername = admin.username ?? admin.user?.username ?? `Staff #${admin.id}`;
            const displayEmail = admin.email ?? admin.user?.email;
            return (
              <div
                key={admin.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-bg-main px-4 py-3"
              >
                <div>
                  <p className="text-sm font-bold text-text-primary">{displayUsername}</p>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-text-secondary">
                    {displayEmail && <span dir="ltr">{displayEmail}</span>}
                    {admin.shift && (
                      <span className="rounded bg-bg-surface px-2 py-0.5 font-mono text-[11px]">
                        {admin.shift}
                      </span>
                    )}
                  </div>
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={removeAdmin.isPending}
                  onClick={() => removeAdmin.mutate(admin.id)}
                  className="text-red-400 hover:bg-red-500/10 hover:text-red-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>حذف از شعبه</span>
                </Button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}