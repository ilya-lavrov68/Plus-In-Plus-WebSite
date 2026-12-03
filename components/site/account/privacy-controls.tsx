"use client";

import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { useState } from "react";
import { Download, Trash2 } from "@/components/ui/icons";
import { useTranslations } from "next-intl";

import { deleteMyAccount, exportMyData } from "@/app/actions/privacy";
import { DELETE_CONFIRMATION } from "@/lib/privacy-terms";
import { Button } from "@/components/ui/button";

/**
 * Права на свои данные в кабинете.
 *
 * Выгрузка собирается на сервере и отдаётся файлом: человек получает копию
 * того, что о нём хранится, без обращения в поддержку. Удаление требует
 * пароля и слова подтверждения — это необратимая операция, и промахнуться
 * кнопкой здесь дороже, чем в любом другом месте кабинета.
 */
export function PrivacyControls({ staff }: { staff: boolean }) {
  const t = useTranslations("account");
  const router = useRouter();
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [password, setPassword] = useState("");
  const [word, setWord] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  async function handleExport() {
    if (exporting) return;
    setExporting(true);
    setExportError(null);
    try {
      const result = await exportMyData();
      if (!result.ok) {
        setExportError(result.error);
        return;
      }
      const blob = new Blob([JSON.stringify(result.data, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `plus-in-plus-data-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.append(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch {
      setExportError(t("privacyExportFailedClient"));
    } finally {
      setExporting(false);
    }
  }

  async function handleDelete() {
    if (deleting) return;
    setDeleting(true);
    setDeleteError(null);
    const formData = new FormData();
    formData.set("password", password);
    formData.set("confirmation", word);
    try {
      const result = await deleteMyAccount(formData);
      if (!result.ok) {
        setDeleteError(result.error);
        return;
      }
      await signOut({ redirect: false, redirectTo: "/" });
      router.replace("/?account=deleted");
      router.refresh();
    } catch {
      setDeleteError(t("privacyDeleteFailedClient"));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h3 className="type-label text-muted-foreground">{t("privacyExportTitle")}</h3>
        <p className="measure mt-2 text-sm leading-relaxed text-muted-foreground">
          {t("privacyExportLead")}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button type="button" variant="neutral" onClick={handleExport} disabled={exporting}>
            <Download aria-hidden="true" className="size-4" />
            {exporting ? t("privacyExporting") : t("privacyExportAction")}
          </Button>
          <span aria-live="polite" className="text-xs text-destructive">
            {exportError}
          </span>
        </div>
      </div>

      <div aria-hidden="true" className="h-px bg-white/[0.08]" />

      <div>
        <h3 className="type-label text-muted-foreground">{t("privacyDeleteTitle")}</h3>
        {staff ? (
          <p className="measure mt-2 text-sm leading-relaxed text-muted-foreground">
            {t("privacyStaffNote")}
          </p>
        ) : (
          <>
            <p className="measure mt-2 text-sm leading-relaxed text-muted-foreground">
              {t("privacyDeleteLead")}
            </p>

            {confirming ? (
              <form
                className="mt-4 flex max-w-md flex-col gap-3"
                onSubmit={(event) => {
                  event.preventDefault();
                  void handleDelete();
                }}
              >
                <label className="flex flex-col gap-1.5 text-sm">
                  {t("privacyDeletePassword")}
                  <input
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                    className="h-11 rounded-[var(--radius-md)] bg-white/[0.04] px-3 text-sm text-foreground outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  />
                </label>
                <label className="flex flex-col gap-1.5 text-sm">
                  {t("privacyDeleteWord", { word: DELETE_CONFIRMATION })}
                  <input
                    type="text"
                    value={word}
                    onChange={(event) => setWord(event.target.value)}
                    required
                    autoComplete="off"
                    className="h-11 rounded-[var(--radius-md)] bg-white/[0.04] px-3 text-sm tracking-[0.2em] text-foreground uppercase outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  />
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <Button type="submit" variant="destructive" disabled={deleting}>
                    <Trash2 aria-hidden="true" className="size-4" />
                    {deleting ? t("privacyDeleting") : t("privacyDeleteConfirm")}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      setConfirming(false);
                      setPassword("");
                      setWord("");
                      setDeleteError(null);
                    }}
                  >
                    {t("privacyCancel")}
                  </Button>
                </div>
                <span aria-live="polite" className="text-xs text-destructive">
                  {deleteError}
                </span>
              </form>
            ) : (
              <div className="mt-4">
                <Button type="button" variant="neutral" onClick={() => setConfirming(true)}>
                  <Trash2 aria-hidden="true" className="size-4" />
                  {t("privacyDeleteAction")}
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
