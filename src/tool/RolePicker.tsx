// Ready-made roles: three as one-click examples under the main box, all ten under Advanced options.
import { useEffect, useState } from 'react';
import { tabKeys } from '../shared/tabs';
import { ROLE_NAMES } from './data';
import { groupOf, LIBRARY_COUNT, ROLE_LIBRARY, type LibNet, type LibraryRole } from './library';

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

const NET_NAME: Record<LibNet, string> = {
  linkedin: 'LinkedIn', github: 'GitHub', stackoverflow: 'Stack Overflow', dribbble: 'Dribbble', behance: 'Behance',
  figma: 'Figma', instagram: 'Instagram', youtube: 'YouTube', medium: 'Medium', producthunt: 'Product Hunt', x: 'X',
};

interface LibraryProps {
  /** The library role last loaded, or null. */
  active: LibraryRole | null;
  onPick: (r: LibraryRole) => void;
  /** This search in X-Ray Finder, on the network where the role's work shows. */
  xrayUrl: (r: LibraryRole) => string;
}

/** One-click roles for every function, grouped by function. */
export function RoleLibrary({ active, onPick, xrayUrl }: LibraryProps) {
  const [group, setGroup] = useState(groupOf(active));
  // a role picked elsewhere (⌘K, a shared link) opens its own tab
  useEffect(() => { if (active) setGroup(groupOf(active)); }, [active]);
  const g = ROLE_LIBRARY.find((x) => x.id === group) ?? ROLE_LIBRARY[0];
  return (
    <div className="rolelib">
      <span className="field-label" id="libL">One-click roles <span className="rolelib-n">{LIBRARY_COUNT}</span></span>
      <div className="rolelib-groups" role="tablist" aria-labelledby="libL" onKeyDown={tabKeys}>
        {ROLE_LIBRARY.map((x) => (
          <button key={x.id} type="button" role="tab" id={'lib-' + x.id} aria-selected={x.id === g.id} aria-controls="libPanel" tabIndex={x.id === g.id ? 0 : -1} className="rolelib-g" onClick={() => setGroup(x.id)}>{x.label}</button>
        ))}
      </div>
      <div className="rolelib-roles" role="tabpanel" id="libPanel" aria-labelledby={'lib-' + g.id}>
        {g.roles.map((r) => (
          <button key={r.name} type="button" className="example" aria-pressed={active?.name === r.name} onClick={() => onPick(r)}>{r.name}</button>
        ))}
      </div>
      {active && (
        <p className="rolelib-best">
          <span>Their work shows on {active.nets.map((k) => NET_NAME[k]).join(', ')}.</span>
          <a href={xrayUrl(active)}>Search there with X-Ray Finder</a>
        </p>
      )}
    </div>
  );
}
