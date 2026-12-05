import { AdminForm, AdminSubmit } from "@/components/admin/pending";
import Link from "next/link";
import { Mail } from "@/components/ui/icons";

import { AdminPageHeader, adminTonalButtonClass } from "@/components/admin/ui";
import { adminLabels } from "@/components/admin/labels";
import { requireStaff } from "@/lib/admin-session";
import { listInquiries, type Inquiry, type InquiryStatus } from "@/lib/inquiries";
import { getRequestLocale } from "@/lib/request-locale";

import { setInquiryStatusAction } from "./actions";

/**
 * Очередь обращений: клиенты пишут свободным текстом, без услуг и оплаты.
 * Каждое обращение живёт здесь отдельно от заказов — чтобы выручка и воронка
 * оставались про заказы, а вопросы не терялись в общем списке.
 */

export const dynamic = "force-dynamic";

const STATUS_TONE: Record<InquiryStatus, string> = {
  new: "bg-primary/15 text-primary",
  in_progress: "bg-white/[0.08] text-on-surface",
  answered: "bg-white/[0.06] text-on-surface",
  closed: "bg-white/[0.04] text-on-surface-variant",
};

function formatDate(value: string, locale: "ru" | "en"): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString(locale === "ru" ? "ru-RU" : "en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function InquiryCard({
  inquiry,
  labels,
  locale,
}: {
  inquiry: Inquiry;
  labels: ReturnType<typeof adminLabels>["inquiries"];
  locale: "ru" | "en";
}) {
  const nextActions: { status: InquiryStatus; label: string }[] = [
    { status: "in_progress", label: labels.markInProgress },
    { status: "answered", label: labels.markAnswered },
    { status: "closed", label: labels.markClosed },
  ].filter((action) => action.status !== inquiry.status) as {
    status: InquiryStatus;
    label: string;
  }[];

  return (
    <article className="rounded-lg bg-white/[0.03] p-5 sm:p-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2 text-sm font-medium text-white">
            {inquiry.name}
            <span
              className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${STATUS_TONE[inquiry.status]}`}
            >
              {labels.statuses[inquiry.status]}
            </span>
          </p>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-on-surface-variant">
            <Link
              href={`mailto:${inquiry.email}`}
              className="transition-colors hover:text-on-surface"
            >
              {inquiry.email}
            </Link>
            {inquiry.phone ? <span>{inquiry.phone}</span> : null}
            <span>{formatDate(inquiry.createdAt, locale)}</span>
            {inquiry.locale ? <span className="uppercase">{inquiry.locale}</span> : null}
          </p>
        </div>
        <Link
          href={`mailto:${inquiry.email}?subject=${encodeURIComponent(
            inquiry.name ? `Re: ${inquiry.name}` : "Plus In Plus",
          )}`}
          className="inline-flex items-center gap-1.5 rounded-md bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-on-surface transition-colors hover:bg-white/[0.1]"
        >
          <Mail aria-hidden="true" className="h-3.5 w-3.5" />
          {labels.contact}
        </Link>
      </header>

      <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-on-surface">
        {inquiry.message}
      </p>

      {inquiry.pageUrl ? (
        <p className="mt-3 font-mono text-[11px] text-white/40">{inquiry.pageUrl}</p>
      ) : null}

      <div className="mt-4 flex flex-wrap gap-2">
        {nextActions.map((action) => (
          <AdminForm key={action.status} action={setInquiryStatusAction}>
            <input type="hidden" name="id" value={inquiry.id} />
            <input type="hidden" name="status" value={action.status} />
            <AdminSubmit idle={action.label} className={adminTonalButtonClass} />
          </AdminForm>
        ))}
      </div>
    </article>
  );
}

export default async function AdminInquiriesPage() {
  const staff = await requireStaff();
  if (!staff) return null;

  const [locale, inquiries] = await Promise.all([
    getRequestLocale(),
    listInquiries(),
  ]);
  const labels = adminLabels(locale);
  const newCount = inquiries.filter((item) => item.status === "new").length;

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        eyebrow={newCount > 0 ? `${newCount} ${labels.inquiries.newBadge}` : undefined}
        title={labels.inquiries.title}
        description={labels.inquiries.description}
      />

      {inquiries.length === 0 ? (
        <p className="rounded-lg bg-white/[0.03] p-6 text-sm text-on-surface-variant">
          {labels.inquiries.empty}
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {inquiries.map((inquiry) => (
            <InquiryCard
              key={inquiry.id}
              inquiry={inquiry}
              labels={labels.inquiries}
              locale={locale}
            />
          ))}
        </div>
      )}
    </div>
  );
}
