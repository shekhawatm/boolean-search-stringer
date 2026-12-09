// Ready-made roles: three as one-click examples under the main box, all ten under Advanced options.
import { ROLE_NAMES } from './data';

/** The three roles offered as examples. */
export const EXAMPLE_ROLES = ['Product designer', 'Software engineer', 'Account executive'];

export function Examples({ active, onPick }: { active: string; onPick: (name: string) => void }) {
  return (
    <div className="examples">
      <span className="examples-l">Try an example:</span>
      {EXAMPLE_ROLES.map((k) => (
        <button key={k} type="button" className="example" aria-pressed={k === active} onClick={() => onPick(k)}>{k}</button>
      ))}
    </div>
  );
}

interface Props {
  /** The role whose titles are in the form right now, or '' when the form has been edited away from it. */
  active: string;
  onPick: (name: string) => void;
}

export function RolePicker({ active, onPick }: Props) {
  return (
    <div className="field">
      <span className="field-label" id="rolesL">All ready-made roles</span>
      <div className="chips" id="roles" role="group" aria-labelledby="rolesL">
        {ROLE_NAMES.map((k) => (
          <button key={k} type="button" className="chip" aria-pressed={k === active} data-role={k} onClick={() => onPick(k)}>
            {k}
          </button>
        ))}
      </div>
      <p className="hint">Fills in titles, skills and words to leave out. Location stays as you set it.</p>
    </div>
  );
}
