export function QuantityInput({ value, onChange, unit = "kg" }: { value: number; onChange: (value: number) => void; unit?: string }) {
  return <label className="quantity-input"><input type="number" min="0" value={value} onChange={e=>onChange(Math.max(0, Number(e.target.value)))} /><span>{unit}</span></label>;
}
