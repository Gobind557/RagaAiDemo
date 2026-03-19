type InputProps = {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  label?: string
  type?: 'text' | 'email' | 'password'
  autoComplete?: string
}

export function Input({
  value,
  onChange,
  placeholder,
  label,
  type = 'text',
  autoComplete,
}: InputProps) {
  return (
    <label className="field">
      {label ? <div className="fieldLabel">{label}</div> : null}
      <input
        className="input"
        value={value}
        placeholder={placeholder}
        type={type}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
      />
    </label>
  )
}

