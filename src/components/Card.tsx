import type { ReactNode } from "react";

interface CardProps {
  title: string;
  children: ReactNode;
  /** Ícone que aparece do lado do título. */
  icon?: string;
  /** Algo pra colocar no canto direito do cabeçalho, tipo um botão ou uma etiqueta. */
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
