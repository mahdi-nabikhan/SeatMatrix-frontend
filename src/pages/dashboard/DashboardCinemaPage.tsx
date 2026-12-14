import { useEffect, useState, type FormEvent } from "react";
import {
  AlertTriangle,
  Building2,
  Loader2,
  Save,
  ShieldAlert,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useAuthUser } from "@/features/auth/hooks/hook"; 
import {
  useDashboardCinemaDetail,
  useDeleteCinema,
  useUpdateCinema,
} from "@/features/dashboard/cinemaSettingsHooks";
import { getPortalUrl } from "@/lib/tenant";

export function DashboardCinemaPage() {
  const { data: user } = useAuthUser();
  const isManager = Boolean(user?.is_tenant_manager);
  const cinemaId = user?.tenant?.id ?? null;

  const { data: cinema, isLoading } = useDashboardCinemaDetail(isManager ? cinemaId : null);
  const updateCinema = useUpdateCinema(cinemaId ?? 0);
  const deleteCinema = useDeleteCinema();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [confirmSchema, setConfirmSchema] = useState("");

  useEffect(() => {
    if (!cinema) return;
    setName(cinema.name ?? "");
    setDescription(cinema.description ?? "");
  }, [cinema]);

  useEffect(() => {
    if (!imageFile) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(imageFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  if (!isManager) {
    return (
      <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-center">
        <ShieldAlert className="mx-auto mb-2 h-8 w-8 text-red-400" />
        <p className="text-sm font-bold text-red-400">
          فقط مدیر کل سینما به تنظیمات عمومی سینما دسترسی دارد.
        </p>
      </div>
    );
  }

  if (isLoading || !cinema) {
    return (
      <div className="flex min-h-[30vh] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-primary" />
      </div>
    );
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    updateCinema.mutate(
      {
        name: name.trim(),
        description: description.trim(),
        image: imageFile,
      },
      {
        onSuccess: () => {
          setImageFile(null);
        },
      }
    );
  };

  const handleDeleteCinema = () => {
    if (confirmSchema.trim() !== cinema.schema_name) return;

    deleteCinema.mutate(undefined, {
      onSuccess: () => {
        toast.success("سینما با موفقیت حذف شد. در حال انتقال به پورتال...");
        window.location.href = getPortalUrl();
      },
    });
  };

  const activeImage = previewUrl ?? cinema.image ?? null;

  return (
    <div className="space-y-6">
      {/* Profile Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-border-subtle bg-bg-surface p-5 sm:p-6"
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-4">
          <div className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-primary" />
            <h2 className="text-base font-extrabold text-text-primary">تنظیمات عمومی سینما</h2>
          </div>

          <span
            dir="ltr"
            className="rounded-lg border border-border-subtle bg-bg-main px-2.5 py-1 font-mono text-xs text-text-secondary"
          >
            schema: {cinema.schema_name}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
          {/* Image Preview & Upload */}
          <div className="space-y-3 md:col-span-4">
            <div className="aspect-[16/10] w-full overflow-hidden rounded-xl border border-border-subtle bg-bg-main">
              {activeImage ? (
                <img src={activeImage} alt={cinema.name} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-text-secondary/40">
                  <Building2 className="h-10 w-10" />
                </div>
              )}
            </div>

            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-border-subtle bg-bg-main px-3 py-2.5 text-xs font-medium text-text-secondary hover:border-primary/60 hover:text-primary">
              <Upload className="h-4 w-4" />
              <span className="truncate">
                {imageFile ? imageFile.name : "تغییر تصویر کاور سینما"}
              </span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
              />
            </label>
          </div>

          {/* Fields */}
          <div className="space-y-4 md:col-span-8">
            <div>
              <label className="mb-1 block text-xs text-text-secondary">نام سینما *</label>
              <Input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="نام مجموعه سینمایی"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-text-secondary">توضیحات سینما</label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="معرفی کوتاه مجموعه، امکانات کلی و..."
                className="w-full rounded-xl border border-border-subtle bg-bg-main px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-secondary focus:border-primary focus:outline-none"
              />
            </div>

            <div className="flex justify-end pt-1">
              <Button type="submit" disabled={updateCinema.isPending}>
                {updateCinema.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                <span>ذخیره تغییرات</span>
              </Button>
            </div>
          </div>
        </div>
      </form>

      {/* Danger Zone */}
      <div className="rounded-2xl border border-red-500/30 bg-red-500/5 p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
          <div className="flex-1 space-y-3">
            <div>
              <h3 className="text-sm font-extrabold text-red-400">منطقه خطر — حذف کامل سینما</h3>
              <p className="mt-1 text-xs leading-6 text-text-secondary">
                با حذف سینما، تمام شعبه‌ها، سالن‌ها، سانس‌ها و اطلاعات اختصاصی این ساب‌دامین برای
                همیشه پاک می‌شوند و قابل بازیابی نیستند.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Input
                dir="ltr"
                value={confirmSchema}
                onChange={(e) => setConfirmSchema(e.target.value)}
                placeholder={`برای تایید بنویسید: ${cinema.schema_name}`}
                className="sm:max-w-xs"
              />

              <Button
                type="button"
                variant="ghost"
                disabled={
                  deleteCinema.isPending || confirmSchema.trim() !== cinema.schema_name
                }
                onClick={handleDeleteCinema}
                className="border border-red-500/40 bg-red-500/10 text-red-400 hover:bg-red-500/20 hover:text-red-300 disabled:opacity-40"
              >
                {deleteCinema.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4" />
                )}
                <span>حذف دائمی سینما</span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}