"use client";

import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { useState } from "react";
import { LogOut } from "@/components/ui/icons";
import { useTranslations } from "next-intl";

import { logout } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Выход из кабинета: сначала серверный экшен, потом локальная сессия. */
export function LogoutButton({ className }: { className?: string }) {
  const t = useTranslations("account");
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogout() {
    if (pending) return;
    setPending(true);
    setError(null);
    try {
      const result = await logout();
      if (!result.ok) {
        setError(result.error ?? t("logoutFailed"));
        return;
      }
      await signOut({ redirect: false, redirectTo: "/" });
      router.replace("/");
      router.refresh();
    } catch {
      setError(t("logoutFailed"));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <Button
        type="button"
        variant="ghost"
        className="justify-start gap-2 px-3 text-muted-foreground hover:text-foreground"
        disabled={pending}
        onClick={handleLogout}
      >
        <LogOut aria-hidden="true" className="size-4" />
        {pending ? t("loggingOut") : t("logout")}
      </Button>
      {error ? (
        <p role="alert" className="px-3 text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
