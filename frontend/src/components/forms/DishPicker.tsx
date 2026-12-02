export function DishPicker({ dishes, selected, onChange }: { dishes: string[]; selected: string[]; onChange: (next: string[]) => void }) {
  return <div className="dish-picker">{dishes.map(dish=><label key={dish}><input type="checkbox" checked={selected.includes(dish)} onChange={e=>onChange(e.target.checked?[...selected,dish]:selected.filter(item=>item!==dish))}/>{dish}</label>)}</div>;
}
