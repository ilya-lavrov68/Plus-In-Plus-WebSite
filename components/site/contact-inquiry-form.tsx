"use client";

import { useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight, CheckCircle2, MessageSquare } from "@/components/ui/icons";

import { submitInquiry } from "@/app/actions/inquiries";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

/**
 * Просто обращение в студию: без выбора услуг, без корзины и без оплаты.
 * Нужен только текст, имя и почта — остальное команда уточнит в переписке.
 */
export function ContactInquiryForm() {
  const t = useTranslations("contact");
  const locale = useLocale();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [reference, setReference] = useState<string | null>(null);

  const reset = () => {
    setPhone("");
    setMessage("");
    setReference(null);
    setError(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError(t("inquiryNameError"));
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(t("inquiryEmailError"));
      return;
    }
    if (message.trim().length < 10) {
      setError(t("inquiryMessageError"));
      return;
    }

    setSending(true);
    try {
      const result = await submitInquiry({
        name,
        email,
        phone,
        message,
        pageUrl: typeof window === "undefined" ? "" : window.location.pathname,
        locale,
      });
      if (!result.ok) {
        setError(result.error ?? t("errorMessage"));
        return;
      }
      setReference(result.reference ?? "");
    } catch {
      setError(t("networkError"));
    } finally {
      setSending(false);
    }
  };

  if (reference !== null) {
    return (
      <div className="mx-auto max-w-2xl rounded-lg bg-white/[0.04] p-8 text-center sm:p-12">
        <CheckCircle2
          aria-hidden="true"
          className="mx-auto h-10 w-10 text-foreground/70"
        />
        <h2 className="mt-5 text-2xl font-semibold tracking-tight">
          {t("inquiryThanksTitle")}
        </h2>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">
          {t("inquiryThanksBody")}
        </p>
        {reference ? (
          <p className="mt-4 text-sm text-muted-foreground">
            {t("inquiryReference", { reference })}
          </p>
        ) : null}
        <Button variant="neutral" className="mt-8" onClick={reset}>
          {t("inquiryAnother")}
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
          {t("inquiryTitle")}
        </h1>
        <p className="mt-3 max-w-xl text-base leading-relaxed text-muted-foreground">
          {t("inquirySubtitle")}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 rounded-lg bg-white/[0.04] p-6 sm:p-8">
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="inquiry-name">{t("inquiryName")}</Label>
            <Input
              id="inquiry-name"
              name="name"
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder={t("inquiryNamePlaceholder")}
              maxLength={120}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="inquiry-email">{t("email")}</Label>
            <Input
              id="inquiry-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder={t("emailPlaceholder")}
              maxLength={160}
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="inquiry-phone">{t("inquiryPhone")}</Label>
          <Input
            id="inquiry-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder={t("inquiryPhonePlaceholder")}
            maxLength={40}
          />
          <p className="text-sm text-muted-foreground">{t("inquiryPhoneHint")}</p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="inquiry-message" className="inline-flex items-center gap-2">
            <MessageSquare aria-hidden="true" className="h-4 w-4 text-muted-foreground" />
            {t("inquiryMessage")}
          </Label>
          <Textarea
            id="inquiry-message"
            name="message"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder={t("inquiryMessagePlaceholder")}
            rows={6}
            maxLength={4000}
            required
          />
        </div>

        {error ? (
          <p
            role="alert"
            className="rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive-text"
          >
            {error}
          </p>
        ) : null}

        <Button type="submit" size="lg" variant="primary" disabled={sending} className="w-full sm:w-auto">
          {sending ? t("inquirySending") : t("inquirySend")}
          <ArrowRight aria-hidden="true" className="ml-2 h-4 w-4" />
        </Button>
      </form>
    </div>
  );
}
