type ToggleSwitchProps = {
  checked: boolean
  onChange: (checked: boolean) => void
  label?: string
}

export function ToggleSwitch({ checked, onChange, label }: ToggleSwitchProps) {
  return (
    <label className="toggleWrap">
      {label ? <span className="toggleLabel">{label}</span> : null}
      <span className={`toggle ${checked ? 'toggleOn' : ''}`}>
        <input
          className="toggleInput"
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span className="toggleTrack" />
        <span className="toggleThumb" />
      </span>
    </label>
  )
}

