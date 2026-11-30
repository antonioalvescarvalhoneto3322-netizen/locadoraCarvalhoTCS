export type ButtonVariant =
  | "primary"
  | "secondary"
  | "success"
  | "danger"
  | "warning"
  | "info"
  | "dark"
  | "light"
  | "outline-warning"
  | "outline-light"
  | "outline-secondary"
  | "outline-danger"
  | "outline-success";

interface ButtonProps {
  label: string;
  variant?: ButtonVariant;
  type?: "button" | "submit";
  disabled?: boolean;
  onClick?: () => void;
  /** Nome de um ícone do bootstrap-icons (ex.: "plus-lg"). */
  icon?: string;
  size?: "sm" | "lg";
  /** Ocupa toda a largura do container. */
  block?: boolean;
  /** Mostra um spinner (ex.: enquanto salva). */
  loading?: boolean;
  /** Mostra só o ícone; o label vira o texto de acessibilidade. */
  iconOnly?: boolean;
}

export function Button({
  label,
  variant = "primary",
  type = "button",
  disabled,
  onClick,
  icon,
  size,
  block,
  loading,
  iconOnly,
}: ButtonProps) {
  const classes = ["btn", `btn-${variant}`, size ? `btn-${size}` : "", block ? "w-100" : ""]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || loading}
      onClick={onClick}
      title={iconOnly ? label : undefined}
      aria-label={iconOnly ? label : undefined}
    >
      {loading ? (
        <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
      ) : (
        icon && <i className={`bi bi-${icon}${iconOnly ? "" : " me-2"}`} aria-hidden="true" />
      )}
      {!iconOnly && label}
    </button>
  );
}
