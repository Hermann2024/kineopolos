export default function Loading() {
  return (
    <div className="space-y-4">
      <div className="skeleton h-8 w-48" />
      <div className="skeleton-card">
        <div className="skeleton h-4 w-32" />
        <div className="skeleton mt-4 h-24 w-full" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="skeleton-card">
          <div className="skeleton h-3 w-24" />
          <div className="skeleton mt-3 h-10 w-20" />
        </div>
        <div className="skeleton-card">
          <div className="skeleton h-3 w-24" />
          <div className="skeleton mt-3 h-10 w-20" />
        </div>
      </div>
    </div>
  );
}
