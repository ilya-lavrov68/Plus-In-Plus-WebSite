"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useEffect, useState, type FormEvent } from "react";
import { Upload } from "@/components/ui/icons";
import { useTranslations } from "next-intl";

import { updateUserProfile } from "@/app/actions/user";
import { UserAvatar } from "@/components/site/user-avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/use-toast";

export interface ProfileDetailsFormProps {
  sessionRole: string;
  initialUser: {
    email: string;
    firstName: string;
    lastName: string;
    avatar: string | null;
    role: string;
  };
}

/**
 * Личные данные в кабинете: имя и фотография.
 *
 * Это не отдельная страница и не диалог, а раздел кабинета, поэтому здесь нет
 * ни заголовка первого уровня, ни карточки-«плитки»: раздел открывается
 * заголовком в странице, а строки формы стоят на волосяных линиях — так же,
 * как остальные данные аккаунта рядом.
 */
export function ProfileDetailsForm({
  initialUser,
  sessionRole,
}: ProfileDetailsFormProps) {
  const { data: session, status, update } = useSession();
  const router = useRouter();
  const t = useTranslations("profile");
  const tAccount = useTranslations("account");

  const [firstName, setFirstName] = useState(initialUser.firstName);
  const [lastName, setLastName] = useState(initialUser.lastName);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(initialUser.avatar);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  const displayName =
    [firstName, lastName].filter(Boolean).join(" ") ||
    session?.user?.name ||
    initialUser.email;
  const staffAccount = ["FOUNDER", "ADMIN", "MANAGER"].includes(initialUser.role);
  const staffSession = ["FOUNDER", "ADMIN", "MANAGER"].includes(sessionRole);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);
    setIsLoading(true);

    try {
      const result =
        avatarFile && avatarFile.size > 0
          ? await updateUserProfile(
              (() => {
                const formData = new FormData();
                formData.set("firstName", firstName);
                formData.set("lastName", lastName);
                formData.set("avatar", avatarFile);
                return formData;
              })(),
            )
          : await updateUserProfile({ firstName, lastName });

      if (result.avatar !== undefined) {
        setAvatarUrl(result.avatar);
      }
      setAvatarFile(null);

      await update();
      router.refresh();

      setFeedback({ kind: "success", text: t("updatedSuccess") });
      toast({ title: t("updatedSuccess") });
    } catch (error) {
      const message =
        error instanceof Error && error.message
          ? error.message
          : t("updateFailed");
      setFeedback({ kind: "error", text: message });
      toast({
        title: t("updateFailed"),
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div>
      {staffAccount && !staffSession ? (
        <div className="mb-8 rounded-[var(--radius-lg)] bg-white/[0.04] p-4">
          <h3 className="text-sm font-semibold">{t("staffReauthTitle")}</h3>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            {t("staffReauthBody")}
          </p>
          <Button asChild variant="outline" size="sm" className="mt-3">
            <Link href="/login?mode=admin">{t("staffReauthAction")}</Link>
          </Button>
        </div>
      ) : null}

      <form onSubmit={handleSubmit}>
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6">
          <div className="flex items-center gap-4">
            <UserAvatar
              user={{
                firstName,
                lastName,
                email: initialUser.email,
                avatar: avatarUrl,
              }}
              size={64}
            />
            <div>
              <p className="text-base font-medium text-foreground">
                {displayName}
              </p>
              <p className="text-sm text-muted-foreground">{initialUser.email}</p>
            </div>
          </div>
          <div className="flex flex-col gap-2 sm:items-end">
            <Label
              htmlFor="avatar-upload"
              className="inline-flex cursor-pointer items-center gap-2 rounded-[var(--radius-md)] bg-white/[0.06] px-3.5 py-2 text-xs font-medium text-foreground transition-colors duration-[var(--pip-motion-hover)] hover:bg-white/[0.10]"
            >
              <Upload aria-hidden="true" className="h-3.5 w-3.5" />
              {avatarFile ? avatarFile.name : t("avatarLabel")}
            </Label>
            <input
              id="avatar-upload"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="sr-only"
              onChange={(event) =>
                setAvatarFile(event.target.files?.[0] ?? null)
              }
            />
            <span className="max-w-[16rem] text-xs text-muted-foreground">
              {t("avatarHint")}
            </span>
          </div>
        </div>
        <div aria-hidden="true" className="h-px bg-white/[0.08]" />

        <dl className="mt-8 grid gap-6 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="firstName" className="type-label text-muted-foreground">
              {t("firstName")}
            </Label>
            <Input
              id="firstName"
              name="firstName"
              value={firstName}
              onChange={(event) => setFirstName(event.target.value)}
              placeholder={t("firstName")}
              maxLength={80}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="lastName" className="type-label text-muted-foreground">
              {t("lastName")}
            </Label>
            <Input
              id="lastName"
              name="lastName"
              value={lastName}
              onChange={(event) => setLastName(event.target.value)}
              placeholder={t("lastName")}
              maxLength={80}
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="email" className="type-label text-muted-foreground">
              {t("email")}
            </Label>
            <Input
              id="email"
              type="email"
              value={initialUser.email}
              disabled
              className="bg-white/[0.03] text-muted-foreground"
            />
            <p className="text-xs text-muted-foreground">{t("emailImmutable")}</p>
          </div>
        </dl>

        {feedback ? (
          <p
            role={feedback.kind === "error" ? "alert" : "status"}
            className={
              feedback.kind === "error"
                ? "mt-6 rounded-[var(--radius-md)] bg-destructive/10 px-4 py-2.5 text-sm text-destructive"
                : "mt-6 rounded-[var(--radius-md)] bg-white/[0.05] px-4 py-2.5 text-sm text-foreground"
            }
          >
            {feedback.text}
          </p>
        ) : null}

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <Button type="submit" disabled={isLoading}>
            {isLoading ? t("saving") : t("saveChanges")}
          </Button>
          <span className="text-xs text-muted-foreground">
            {tAccount("profileLead")}
          </span>
        </div>
      </form>
    </div>
  );
}
