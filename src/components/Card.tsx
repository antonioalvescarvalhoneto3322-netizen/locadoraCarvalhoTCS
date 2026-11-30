import type { ReactNode } from "react";

interface CardProps {
  title: string;
  children: ReactNode;
  /** Ícone do bootstrap-icons ao lado do título. */
  icon?: string;
  /** Conteúdo à direita do título (ex.: um botão ou badge). */
  headerRight?: ReactNode;
  footer?: ReactNode;
  className?: string;
}

export function Card({ title, children, icon, headerRight, footer, className = "" }: CardProps) {
  return (
    <div className={`card bg-dark border-secondary-subtle shadow-sm h-100 ${className}`}>
      <div className="card-header d-flex justify-content-between align-items-center gap-2 border-warning border-opacity-50">
        <h2 className="h6 mb-0 text-warning text-uppercase fw-bold">
          {icon && <i className={`bi bi-${icon} me-2`} aria-hidden="true" />}
          {title}
        </h2>
        {headerRight}
      </div>
      <div className="card-body">{children}</div>
      {footer && <div className="card-footer">{footer}</div>}
    </div>
  );
}
