// The row of ten ready-made roles above the form.
import { ROLE_NAMES } from './data';

interface Props {
  /** The role whose titles are in the form right now, or '' when the form has been edited away from it. */
  active: string;
  onPick: (name: string) => void;
}

export function RolePicker({ active, onPick }: Props) {
  return (
    <div className="roles" id="roles">
      <span className="lab">Pick a role</span>
      {ROLE_NAMES.map((k) => (
        <button key={k} type="button" className={k === active ? 'chip on' : 'chip'} data-role={k} onClick={() => onPick(k)}>
          {k}
        </button>
      ))}
    </div>
  );
}
