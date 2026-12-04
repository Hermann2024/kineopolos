import Link from "next/link";
import { cn } from "@/lib/utils";
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";

export function Button({
  className,
  variant = "primary",
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
}) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition duration-200 disabled:pointer-events-none disabled:opacity-50",
        variant === "primary" &&
          "bg-[linear-gradient(135deg,var(--brand)_0%,var(--brand-mid)_100%)] text-white shadow-[0_10px_24px_-14px_rgba(12,107,111,0.85)] hover:brightness-[1.03] hover:-translate-y-0.5 active:translate-y-0",
        variant === "secondary" &&
          "border border-[var(--line)] bg-white/95 text-[var(--ink)] shadow-[var(--shadow-inset)] hover:border-[var(--brand)]/35 hover:bg-[var(--mist)]",
        variant === "ghost" &&
          "text-[var(--muted)] hover:bg-[var(--mist)] hover:text-[var(--ink)]",
        variant === "danger" &&
          "bg-[var(--danger)] text-white shadow-[0_10px_22px_-14px_rgba(194,59,76,0.7)] hover:brightness-95",
        className,
      )}
      {...props}
    />
  );
}

const fieldControl =
  "w-full rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2.5 text-sm text-[var(--ink)] outline-none transition placeholder:text-[var(--muted)]/70 focus:border-[var(--brand)] focus:shadow-[var(--focus-ring)]";

export function Input({
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(fieldControl, className)} {...props} />;
}

export function Textarea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(fieldControl, "min-h-[5.5rem] resize-y", className)} {...props} />;
}

export function Select({
  className,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cn(fieldControl, className)} {...props}>
      {children}
    </select>
  );
}

export function Label({ children, htmlFor }: { children: ReactNode; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-[var(--ink)]">
      {children}
    </label>
  );
}

export function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <div>
      <Label>{label}</Label>
      {children}
      {hint ? <p className="mt-1 text-xs text-[var(--muted)]">{hint}</p> : null}
    </div>
  );
}

export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "success" | "warn" | "danger" | "brand";
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold tracking-wide",
        tone === "neutral" && "bg-[var(--mist)] text-[var(--ink)]",
        tone === "success" && "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-100",
        tone === "warn" && "bg-amber-50 text-amber-900 ring-1 ring-amber-100",
        tone === "danger" && "bg-rose-50 text-rose-700 ring-1 ring-rose-100",
        tone === "brand" && "bg-[var(--brand-soft)] text-[var(--brand-dark)] ring-1 ring-[var(--brand)]/10",
      )}
    >
      {children}
    </span>
  );
}

export function Panel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn("surface-card p-5 sm:p-6", className)}>{children}</div>;
}

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <div className="mb-2 h-1 w-10 rounded-full bg-[linear-gradient(90deg,var(--brand),var(--accent))]" />
        <h1 className="font-[family-name:var(--font-display)] text-[1.85rem] leading-tight tracking-tight text-[var(--ink)] sm:text-[2rem]">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
            {subtitle}
          </p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}

export function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-[var(--line)] bg-[var(--surface-2)] px-6 py-12 text-center">
      <p className="font-semibold text-[var(--ink)]">{title}</p>
      <p className="mx-auto mt-1 max-w-md text-sm text-[var(--muted)]">{description}</p>
    </div>
  );
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return <p className="section-title mb-2 px-1">{children}</p>;
}

export function PanelTitle({
  children,
  meta,
}: {
  children: ReactNode;
  meta?: ReactNode;
}) {
  return (
    <div className="panel-title-row">
      <h2 className="panel-title">{children}</h2>
      {meta ? <div className="panel-title-meta">{meta}</div> : null}
    </div>
  );
}

export function PrimaryLink({
  href,
  children,
  className,
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link href={href} className={cn("btn-primary-link", className)}>
      {children}
    </Link>
  );
}

export function SecondaryLink({
  href,
  children,
  className,
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link href={href} className={cn("btn-secondary-link", className)}>
      {children}
    </Link>
  );
}

export function TextLink({
  href,
  children,
  className,
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link href={href} className={cn("text-link", className)}>
      {children}
    </Link>
  );
}

export function Callout({
  children,
  tone = "info",
  className,
}: {
  children: ReactNode;
  tone?: "success" | "warn" | "danger" | "info";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "callout",
        tone === "success" && "callout-success",
        tone === "warn" && "callout-warn",
        tone === "danger" && "callout-danger",
        tone === "info" && "callout-info",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function StatTile({
  label,
  value,
  className,
}: {
  label: string;
  value: ReactNode;
  className?: string;
}) {
  const numeric = typeof value === "string" || typeof value === "number";
  return (
    <div className={cn("stat-tile", className)}>
      <p className="section-title">{label}</p>
      <div
        className={cn(
          "mt-2",
          numeric && "font-[family-name:var(--font-display)] text-3xl tracking-tight",
        )}
      >
        {value}
      </div>
    </div>
  );
}
