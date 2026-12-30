export default function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white p-3.5 shadow-sm">
      <div className="flex gap-3">
        <div className="skeleton-shimmer h-20 w-20 shrink-0 rounded-xl" />
        <div className="flex flex-1 flex-col justify-between py-0.5">
          <div className="space-y-2">
            <div className="skeleton-shimmer h-3 w-24 rounded-full" />
            <div className="skeleton-shimmer h-4 w-full rounded-full" />
            <div className="skeleton-shimmer h-3 w-2/3 rounded-full" />
          </div>
          <div className="mt-2 flex items-center justify-between">
            <div className="skeleton-shimmer h-5 w-16 rounded-full" />
            <div className="skeleton-shimmer h-6 w-20 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}