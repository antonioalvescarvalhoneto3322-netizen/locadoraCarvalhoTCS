interface InputProps {
  label: string;
  name: string;
  type?: "text" | "number" | "email" | "date" | "datetime-local" | "tel" | "search";
  value: string | number;
  onChange: (valor: string) => void;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  min?: string | number;
  max?: string | number;
  step?: string | number;
  /** Texto de ajuda exibido abaixo do campo. */
  help?: string;
  /** Ícone (bootstrap-icons) exibido à esquerda do campo. */
  icon?: string;
}

export function Input({
  label,
  name,
  type = "text",
  value,
  onChange,
  placeholder,
  error,
  disabled,
  required,
  min,
  max,
  step,
  help,
  icon,
}: InputProps) {
  // Em campos numéricos, o zero aparece vazio (com "0" de dica). Assim o usuário
  // apaga e digita normalmente, sem o zero "grudado" na frente (ex.: 020000).
  const numerico = type === "number";
  const exibido = numerico && value === 0 ? "" : value;

  const campo = (
    <input
      id={name}
      name={name}
      type={type}
      inputMode={numerico ? "decimal" : undefined}
      className={`form-control ${error ? "is-invalid" : ""}`}
      value={exibido}
      placeholder={placeholder ?? (numerico ? "0" : undefined)}
      disabled={disabled}
      required={required}
      min={min}
      max={max}
      step={step}
      onChange={(e) => onChange(e.target.value)}
    />
  );

  return (
    <div className="mb-3">
      <label htmlFor={name} className="form-label">
        {label}
        {required && <span className="text-warning ms-1">*</span>}
      </label>
      {icon ? (
        <div className="input-group has-validation">
          <span className="input-group-text">
            <i className={`bi bi-${icon}`} aria-hidden="true" />
          </span>
          {campo}
          {error && <div className="invalid-feedback">{error}</div>}
        </div>
      ) : (
        <>
          {campo}
          {error && <div className="invalid-feedback">{error}</div>}
        </>
      )}
      {help && !error && <div className="form-text">{help}</div>}
    </div>
  );
}
