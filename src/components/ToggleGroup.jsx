/**
 * A row of pill buttons where exactly one is selected.
 *
 * @param options   [{ value, label }]
 * @param value     the selected option's value
 * @param onChange  called with the clicked option's value
 */
export function ToggleGroup({ options, value, onChange }) {
  return (
    <div className="ctrl">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className={option.value === value ? 'pill on' : 'pill'}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
