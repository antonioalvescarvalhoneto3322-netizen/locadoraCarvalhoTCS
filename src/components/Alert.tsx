export type AlertType = "success" | "danger" | "warning" | "info";

interface AlertProps {
  type: AlertType;
  message: string;
  onClose?: () => void;
}

const icones: Record<AlertType, string> = {
  success: "check-circle-fill",
  danger: "x-octagon-fill",
  warning: "exclamation-triangle-fill",
  info: "info-circle-fill",
};

export function Alert({ type, message, onClose }: AlertProps) {
  if (!message) return null;
  return (
    <div className={`alert alert-${type} d-flex align-items-start gap-2 ${onClose ? "alert-dismissible" : ""}`} role="alert">
      <i className={`bi bi-${icones[type]} flex-shrink-0`} aria-hidden="true" />
      <div className="flex-grow-1">{message}</div>
      {onClose && <button type="button" className="btn-close" aria-label="Fechar" onClick={onClose} />}
    </div>
  );
}
