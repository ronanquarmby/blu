import type { ReactNode } from "react";

export function SectionContainer({
  children,
  className = "",
  wide = false,
  as: Tag = "section",
  id,
}: {
  children: ReactNode;
  className?: string;
  wide?: boolean;
  as?: "section" | "div" | "header" | "footer";
  id?: string;
}) {
  return (
    <Tag id={id} className={className}>
      <div className={wide ? "blu-container-wide" : "blu-container"}>{children}</div>
    </Tag>
  );
}
