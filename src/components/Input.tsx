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
  const campo = (
    <input
      id={name}
      name={name}
      type={type}
      className={`form-control ${error ? "is-invalid" : ""}`}
      value={value}
      placeholder={placeholder}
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
