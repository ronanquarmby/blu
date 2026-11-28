import Link from "next/link";

type Props = {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  breadcrumbs?: { href?: string; label: string }[];
};

export function AdminPageHeader({ title, description, actions, breadcrumbs }: Props) {
  return (
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div>
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav className="mb-1 flex flex-wrap gap-1 text-xs text-[#6d7175]">
            {breadcrumbs.map((crumb, i) => (
              <span key={`${crumb.label}-${i}`} className="flex items-center gap-1">
                {i > 0 && <span>/</span>}
                {crumb.href ? (
                  <Link href={crumb.href} className="hover:text-[#202223]">
                    {crumb.label}
                  </Link>
                ) : (
                  <span>{crumb.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}
        <h1 className="text-2xl font-semibold tracking-tight text-[#202223]">{title}</h1>
        {description && <p className="mt-1 text-sm text-[#6d7175]">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
