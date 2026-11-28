export function AdminCard({
  children,
  className = "",
  title,
  actions,
}: {
  children: React.ReactNode;
  className?: string;
  title?: string;
  actions?: React.ReactNode;
}) {
  return (
    <section className={`rounded-xl border border-[#e1e3e5] bg-white shadow-sm ${className}`}>
      {(title || actions) && (
        <div className="flex items-center justify-between border-b border-[#e1e3e5] px-4 py-3">
          {title ? <h2 className="text-sm font-semibold text-[#202223]">{title}</h2> : <span />}
          {actions}
        </div>
      )}
      <div className="p-4">{children}</div>
    </section>
  );
}
