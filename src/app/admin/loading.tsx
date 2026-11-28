export default function AdminLoading() {
  return (
    <div className="space-y-5" aria-busy="true" aria-live="polite">
      <div className="h-8 w-48 animate-pulse rounded bg-[#e1e3e5]" />
      <div className="h-4 w-72 animate-pulse rounded bg-[#e1e3e5]" />
      <div className="h-64 animate-pulse rounded-xl border border-[#e1e3e5] bg-white" />
    </div>
  );
}
