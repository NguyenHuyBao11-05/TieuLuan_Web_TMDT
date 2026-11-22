function QuantityInput({ value, max, onChange }) {
  return (
    <div className="quantity">
      <button type="button" onClick={() => onChange(value - 1)} disabled={value <= 1}>−</button>
      <input
        type="number"
        min="1"
        max={max}
        value={value}
        onChange={(event) => onChange(Number(event.target.value) || 1)}
      />
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= max}>+</button>
    </div>
  )
}

export default QuantityInput
