export interface EventWindow { date: string; start: string; end: string }

export function WindowFields({ initial }: { initial?: EventWindow }) {
  return <div className="fields tournament-window">
    <label>Date<input type="date" name="date" defaultValue={initial?.date} required/></label>
    <label>Start time<input type="time" name="start" defaultValue={initial?.start} required/></label>
    <label>End time<input type="time" name="end" defaultValue={initial?.end} required/></label>
  </div>;
}
