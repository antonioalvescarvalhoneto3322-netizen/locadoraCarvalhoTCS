import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  icon?: string;
  /** Botões que ficam do lado direito do título, como "Nova marca". */
  actions?: ReactNode;
}

export function PageHeader({ title, subtitle, icon, actions }: PageHeaderProps) {
  return (
    <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 border-bottom border-warning border-opacity-50 pb-3 mb-4">
      <div>
        <h1 className="h3 fw-bold mb-1">
          {icon && <i className={`bi bi-${icon} text-warning me-2`} aria-hidden="true" />}
          {title}
        </h1>
        {subtitle && <p className="text-secondary mb-0">{subtitle}</p>}
      </div>
      {actions && <div className="d-flex flex-wrap align-items-center gap-2">{actions}</div>}
    </div>
  );
}
