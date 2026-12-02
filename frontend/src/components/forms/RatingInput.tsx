export function RatingInput({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  return <div className="rating-input" role="group" aria-label="Rating">{[1,2,3,4,5].map(n=><button type="button" key={n} aria-label={`${n} stars`} aria-pressed={value===n} onClick={()=>onChange(n)}>{n <= value ? "★" : "☆"}</button>)}</div>;
}
