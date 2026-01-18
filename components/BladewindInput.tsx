type BladewindInputProps = {
  id: string;
  name: string;
  label: string;
  value?: string;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
};

export default function BladewindInput({
  id,
  name,
  label,
  value = "",
  required = false,
  disabled = false,
  placeholder = "",
  className = "",
}: BladewindInputProps) {
  const requiredSymbol = required ? " *" : "";
  const inputClass = [
    "bw-input",
    "peer",
    required ? "required" : "",
    name,
    label ? "placeholder-transparent dark:placeholder-transparent" : "",
    "medium",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={`relative w-full dv-${name} mb-4`}>
      <input
        type="text"
        id={id}
        name={name}
        defaultValue={value}
        required={required}
        disabled={disabled}
        className={inputClass}
        placeholder={`${placeholder || label}${requiredSymbol}`}
        autoComplete="new-password"
      />
      {label && (
        <label className="form-label medium" htmlFor={id}>
          {label}
        </label>
      )}
    </div>
  );
}
