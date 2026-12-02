// Boolean Stringer: pick a role, shape it, and get every search string for it at once.
// State lives here; the pure string building is in strings.ts and each panel is its own component.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { site } from '../config';
import { useCommands } from '../shared/commands';
import { useSaved } from '../shared/savedSearches';
import { Shell } from '../shared/Shell';
import { jumpTo, store } from '../shared/util';
import { restartClass } from './anim';
import {
  BREADTHS, BREADTH_SAY, EMPTY_FORM, FIRST_LIVE, ROLE_FRED, ROLE_NAMES, isBreadth, roleOf,
  type Breadth, type FormVals, type PoseName,
} from './data';
import { Helper, useHelper } from './Helper';
import { PackDialog, Toast, useToast } from './Overlays';
import { Pack } from './Pack';
import { EMPTY_VIEW, nextView } from './packView';
import { RolePanel } from './RolePanel';
import { RolePicker } from './RolePicker';
import { SavedPanel, type SavedPack } from './SavedPanel';
import { addTitle, brief, buildPack, defaultSaveName, packMeta, packText, packTitle } from './strings';

// localStorage keys, unchanged from the single-page version
const K_FORM = 'bs-form', K_BREADTH = 'bs-breadth', K_ROLE = 'bs-role';

/** Lay saved values over the form, field by field, the way the old page's setVals did. */
function mergeVals(base: FormVals, v: Partial<Record<keyof FormVals, unknown>> | null | undefined): FormVals {
  const out = { ...base };
  if (!v || typeof v !== 'object') return out;
  (Object.keys(EMPTY_FORM) as (keyof FormVals)[]).forEach((k) => {
    const x = v[k];
    if (x === undefined) return;
    if (k === 'noin') out.noin = Boolean(x);
    else out[k] = x == null ? '' : String(x);
  });
  return out;
}

interface Boot {
  form: FormVals;
  breadth: Breadth;
  role: string;
  idle: PoseName;
}

function boot(): Boot {
  const b = store.get<unknown>(K_BREADTH, 'bal');
  const r = store.get<unknown>(K_ROLE, '');
  let role = typeof r === 'string' ? r : '';
  const saved = store.get<Partial<FormVals> | null>(K_FORM, null);
  let form: FormVals;
  if (saved) form = mergeVals(EMPTY_FORM, saved);
  else {
    role = 'Product designer';
    const v = roleOf(role)!; // non-null: 'Product designer' is one of the ten roles
    form = { title: v.title, must: v.must, nice: v.nice, exc: v.exc, loc: 'Brazil | Argentina', sen: '', noin: false };
  }
  const def = roleOf(role);
  return { form, breadth: isBreadth(b) ? b : 'bal', role, idle: def ? ROLE_FRED[def.fam][0] : 'hips' };
}

export function App() {
  const [init] = useState(boot);
  const [form, setForm] = useState<FormVals>(init.form);
  const [breadth, setBreadth] = useState<Breadth>(init.breadth);
  const [roleName, setRoleName] = useState(init.role);
  const [saveName, setSaveName] = useState('');
  const [dlg, setDlg] = useState({ text: '', n: 0 });
  const helper = useHelper(init.idle);
  const { react, setIdle, typing } = helper;
  const toast = useToast();
  const addSaved = useSaved((s) => s.add);
  const removeSaved = useSaved((s) => s.remove);

  const b = useMemo(() => brief(form, breadth, roleName), [form, breadth, roleName]);
  const pack = useMemo(() => buildPack(b), [b]);

  // remember what changed since last time, so cards can show what's new
  const [view, setView] = useState(() => nextView(EMPTY_VIEW, pack));
  if (view.pack !== pack) setView(nextView(view, pack));

  // the form is remembered on every change, as before
  useEffect(() => { store.set(K_FORM, form); }, [form]);

  /* ---------- the live note under the headline ---------- */
  const live = useRef<HTMLDivElement>(null);
  const lastChange = useRef(0);
  const [liveText, setLiveText] = useState(FIRST_LIVE);
  useLayoutEffect(() => {
    if (view.seq < 2) return; // the first paint isn't news
    lastChange.current = Date.now();
    restartClass(live.current, 'tick');
    setLiveText(`${view.changed} string${view.changed === 1 ? '' : 's'} updated just now`);
  }, [view.seq, view.changed]);
  useEffect(() => {
    const t = window.setInterval(() => {
      if (!lastChange.current) return;
      const s = Math.round((Date.now() - lastChange.current) / 1000);
      if (s >= 5) setLiveText(`Live. Last update ${s < 60 ? s + ' seconds' : Math.round(s / 60) + ' min'} ago.`);
    }, 5000);
    return () => clearInterval(t);
  }, []);

  /* ---------- actions ---------- */
  const activeRole = roleOf(roleName)?.title === form.title ? roleName : '';
  const title = pack.length ? packTitle(b) : 'Your string pack';

  const pickRole = useCallback((name: string) => {
    const v = roleOf(name);
    if (!v) return;
    store.set(K_ROLE, name);
    const next = { ...form, title: v.title, must: v.must, nice: v.nice, exc: v.exc };
    const [p, c] = ROLE_FRED[v.fam];
    setRoleName(name);
    setForm(next);
    setIdle(p);
    const n = buildPack(brief(next, breadth, name)).length;
    react(`${name}: ${n} strings ready. The best fits are on top.`, p, c);
  }, [form, breadth, react, setIdle]);

  const chooseBreadth = (x: Breadth) => {
    if (x === breadth) return;
    setBreadth(x);
    store.set(K_BREADTH, x);
    const [msg, p, c] = BREADTH_SAY[x];
    react(msg, p, c);
  };

  const onField = <Key extends keyof FormVals>(key: Key, value: FormVals[Key]) => {
    setForm((f) => ({ ...f, [key]: value }));
    typing();
  };

  const onSuggest = (t: string) => {
    setForm((f) => ({ ...f, title: addTitle(f.title, t) }));
    react('Added. More titles, more people.', 'bounce');
  };

  const copyAll = () => {
    if (!pack.length) { toast.show('Pick a role first'); return; }
    const text = packText(title, breadth, form.loc, pack);
    const blocked = () => setDlg((d) => ({ text, n: d.n + 1 }));
    try {
      navigator.clipboard.writeText(text).then(() => {
        toast.show(`Copied ${pack.length} strings`);
        react(`All ${pack.length} strings copied. Drop them in your role notes.`, 'tasks', 'juggle');
      }, blocked);
    } catch {
      blocked();
    }
  };

  const save = () => {
    if (!pack.length) { toast.show('Pick a role first'); return; }
    const name = saveName.trim() || defaultSaveName(form);
    addSaved('stringer', name, { name, v: form, breadth, role: roleName });
    setSaveName('');
    toast.show('Saved ' + name);
    react('Saved. It’s under Saved packs.', 'tasks', 'calendar');
  };

  const load = (s: SavedPack) => {
    setForm((f) => mergeVals(f, s.v));
    setBreadth(isBreadth(s.breadth) ? s.breadth : 'bal');
    setRoleName(s.role || '');
    react('Loaded ' + s.name + '.', 'notes', 'notes');
  };

  const del = (s: SavedPack) => {
    removeSaved(s._id);
    toast.show('Deleted');
  };

  /* ---------- ⌘K palette: same groups and labels as before ---------- */
  useCommands('stringer', () => [
    ...ROLE_NAMES.map((k) => ({
      group: 'Roles',
      label: k,
      run: () => { pickRole(k); jumpTo(document.querySelector(`#roles [data-role="${CSS.escape(k)}"]`)); },
    })),
    ...BREADTHS.map((x) => ({
      group: 'How wide',
      label: 'Make it ' + x.label.toLowerCase(),
      run: () => { chooseBreadth(x.id); jumpTo(document.querySelector(`#breadth [data-b="${x.id}"]`)); },
    })),
    { group: 'Actions', label: 'Save this search', run: save },
    { group: 'Actions', label: 'Copy the whole pack', run: copyAll },
  ]);

  return (
    <Shell
      site={site}
      helper={<Helper view={helper.view} />}
      heroExtra={
        <div className="live" id="live" aria-live="polite" ref={live}>
          <span className="dot" />
          <span id="liveText">{liveText}</span>
        </div>
      }
    >
      <RolePicker active={activeRole} onPick={pickRole} />
      <div className="cols">
        <div className="brief">
          <RolePanel form={form} breadth={breadth} onField={onField} onSuggest={onSuggest} onBreadth={chooseBreadth} />
          <SavedPanel name={saveName} onName={setSaveName} onSave={save} onLoad={load} onDelete={del} />
        </div>
        <Pack
          view={view}
          title={title}
          meta={pack.length ? packMeta(b, pack, breadth) : ''}
          onCopyAll={copyAll}
          onCopied={(s) => {
            toast.show('Copied: ' + s.name);
            react('Copied. Paste it straight in.', 'email', 'joy');
          }}
          onCopyBlocked={() => toast.show('Selected. Press Ctrl+C or ⌘C.')}
          onOpen={() => react('Opening it. Skim page one, then tune.', 'laptop', 'magnify')}
        />
      </div>
      <PackDialog text={dlg.text} openN={dlg.n} />
      <Toast msg={toast.msg} on={toast.on} />
    </Shell>
  );
}
