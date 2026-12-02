export default function Loading() {
  return (
    <div className="animate-pulse space-y-4">
      <div className="h-8 w-48 rounded-lg bg-[var(--mist)]" />
      <div className="h-32 rounded-2xl bg-[var(--mist)]" />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="h-40 rounded-2xl bg-[var(--mist)]" />
        <div className="h-40 rounded-2xl bg-[var(--mist)]" />
      </div>
    </div>
  );
}
