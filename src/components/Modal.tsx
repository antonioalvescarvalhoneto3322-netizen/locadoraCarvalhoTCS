import type { ReactNode } from "react";
import { Button, type ButtonVariant } from "./Button";

interface ModalProps {
  show: boolean;
  title: string;
  onClose: () => void;
  onConfirm?: () => void;
  children?: ReactNode;
  confirmLabel?: string;
  confirmVariant?: ButtonVariant;
  loading?: boolean;
}

/** A janelinha de confirmação ("Deseja realmente excluir?").
 * Usa o visual do Bootstrap, mas quem abre e fecha é o React, pela prop show. */
export function Modal({
  show,
  title,
  onClose,
  onConfirm,
  children,
  confirmLabel = "Confirmar",
  confirmVariant = "danger",
  loading,
}: ModalProps) {
  if (!show) return null;

  return (
    <>
      <div className="modal d-block" tabIndex={-1} role="dialog" aria-modal="true" onClick={onClose}>
        <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
          <div className="modal-content border-warning">
            <div className="modal-header">
              <h5 className="modal-title">{title}</h5>
              <button type="button" className="btn-close" aria-label="Fechar" onClick={onClose} />
            </div>
            <div className="modal-body">{children}</div>
            <div className="modal-footer">
              <Button label="Cancelar" variant="secondary" onClick={onClose} />
              {onConfirm && (
                <Button label={confirmLabel} variant={confirmVariant} onClick={onConfirm} loading={loading} />
              )}
            </div>
          </div>
        </div>
      </div>
      <div className="modal-backdrop show" />
    </>
  );
}
