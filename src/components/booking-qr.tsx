"use client";

import { useEffect, useState } from "react";

export function BookingQr({
  slug,
  pathPrefix = "/rdv",
}: {
  slug: string;
  /** Prefixe d’URL publique, ex. /rdv ou /salle */
  pathPrefix?: string;
}) {
  const path = slug.startsWith("/")
    ? slug
    : `${pathPrefix.replace(/\/$/, "")}/${slug}`;
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    setUrl(`${window.location.origin}${path}`);
  }, [path]);

  if (!url) {
    return (
      <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
        <div className="skeleton h-[180px] w-[180px] rounded-xl" />
        <div className="text-sm">
          <p className="font-semibold text-[var(--ink)]">QR code</p>
          <p className="mt-1 break-all text-[var(--muted)]">{path}</p>
        </div>
      </div>
    );
  }

  const qr = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(url)}`;

  return (
    <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={qr}
        alt={`QR ${path}`}
        width={180}
        height={180}
        className="rounded-xl border border-[var(--line)] bg-white p-2 shadow-[var(--shadow-sm)]"
      />
      <div className="text-sm">
        <p className="font-semibold text-[var(--ink)]">QR code</p>
        <p className="mt-1 break-all text-[var(--muted)]">{url}</p>
        <p className="mt-2 text-xs text-[var(--muted)]">
          À afficher en salle d’attente.
        </p>
      </div>
    </div>
  );
}
