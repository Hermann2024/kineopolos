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
        <div className="skeleton h-[148px] w-[148px] rounded-xl" />
        <div>
          <p className="public-link-tile-label">QR code</p>
          <p className="mt-1 break-all font-mono text-sm font-semibold text-[var(--ink)]">
            {path}
          </p>
        </div>
      </div>
    );
  }

  const qr = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(url)}`;

  return (
    <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={qr}
        alt={`QR ${path}`}
        width={148}
        height={148}
        className="rounded-2xl border border-[var(--line)] bg-white p-2.5 shadow-[var(--shadow-sm)]"
      />
      <div>
        <p className="public-link-tile-label">QR code RDV</p>
        <p className="mt-1 break-all font-mono text-sm font-semibold text-[var(--ink)]">
          {url}
        </p>
        <p className="public-link-tile-hint mt-2">
          À afficher en salle d’attente ou à envoyer au patient.
        </p>
      </div>
    </div>
  );
}
