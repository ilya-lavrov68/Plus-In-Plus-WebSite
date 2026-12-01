"use client";

import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";

import { changePassword } from "@/app/actions/user";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/use-toast";

/**
 * Пароль — часть раздела «Безопасность», а не отдельная карточка на странице.
 *
 * После смены пароля сервер помечает сессии отозванными, поэтому браузер
 * выходит из аккаунта и уходит на вход: кабинет не должен оставаться в
 * «мёртвом» состоянии.
 */
export function PasswordForm() {
  const router = useRouter();
  const t = useTranslations("profile");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isChangingPassword) return;
    setPasswordError(null);
    setIsChangingPassword(true);
    try {
      await changePassword({ currentPassword, newPassword, confirmPassword });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast({ title: t("passwordChanged") });
      await signOut({ redirect: false });
      router.push("/login");
      router.refresh();
    } catch (error) {
      const message =
        error instanceof Error && error.message
          ? error.message
          : t("passwordChangeFailed");
      setPasswordError(message);
      toast({
        title: t("passwordChangeFailed"),
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsChangingPassword(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} aria-label={t("passwordTitle")}>
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <Label
            htmlFor="current-password"
            className="type-label text-muted-foreground"
          >
            {t("currentPassword")}
          </Label>
          <Input
            id="current-password"
            type="password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label
            htmlFor="new-password"
            className="type-label text-muted-foreground"
          >
            {t("newPassword")}
          </Label>
          <Input
            id="new-password"
            type="password"
            autoComplete="new-password"
            minLength={12}
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label
            htmlFor="confirm-new-password"
            className="type-label text-muted-foreground"
          >
            {t("confirmPassword")}
          </Label>
          <Input
            id="confirm-new-password"
            type="password"
            autoComplete="new-password"
            minLength={12}
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            required
          />
        </div>
      </div>
      <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
        {t("passwordHint")}
      </p>
      {passwordError ? (
        <p
          role="alert"
          className="mt-4 rounded-[var(--radius-md)] bg-destructive/10 px-4 py-2.5 text-sm text-destructive"
        >
          {passwordError}
        </p>
      ) : null}
      <Button
        type="submit"
        variant="outline"
        className="mt-6"
        disabled={isChangingPassword}
      >
        {isChangingPassword ? t("changingPassword") : t("changePassword")}
      </Button>
    </form>
  );
}
