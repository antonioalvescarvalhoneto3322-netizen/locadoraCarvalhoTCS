interface LoadingProps {
  message?: string;
}

export function Loading({ message = "Carregando..." }: LoadingProps) {
  return (
    <div className="d-flex flex-column align-items-center justify-content-center py-5 text-secondary">
      <div className="spinner-border text-warning mb-3" role="status" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
