export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface SelectProps {
  label: string;
  name: string;
  value: string;
  options: SelectOption[];
  onChange: (valor: string) => void;
  /** Texto da primeira opção, a que fica vazia (ex.: "Selecione..."). */
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
}

export function Select({
  label,
  name,
  value,
  options,
  onChange,
  placeholder,
  error,
  disabled,
  required,
}: SelectProps) {
  return (
    <div className="mb-3">
      <label htmlFor={name} className="form-label">
        {label}
        {required && <span className="text-warning ms-1">*</span>}
      </label>
      <select
        id={name}
        name={name}
        className={`form-select ${error ? "is-invalid" : ""}`}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((opcao) => (
          <option key={opcao.value} value={opcao.value} disabled={opcao.disabled}>
            {opcao.label}
          </option>
        ))}
      </select>
      {error && <div className="invalid-feedback">{error}</div>}
    </div>
  );
}
