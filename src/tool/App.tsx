// Boolean Stringer: pick a role, shape it, and get every search string for it at once.
// State lives here; the pure string building is in strings.ts and each panel is its own component.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { site } from '../config';
import { useCommands } from '../shared/commands';
import { useSaved } from '../shared/savedSearches';
import { JdPanel } from '../shared/JdPanel';
import { readJd } from '../shared/jd';
import { placeNote, plain } from '../shared/plain';
import { SearchTools } from '../shared/SearchTools';
import { clearShared, readShared, shareLink } from '../shared/share';
import { Shell } from '../shared/Shell';
import { jumpTo, store } from '../shared/util';
import { restartClass } from './anim';
import {
  BREADTHS, BREADTH_SAY, EMPTY_FORM, FIRST_LIVE, ROLE_FRED, ROLE_NAMES, isBreadth, roleOf,
  famOf, type Breadth, type FormVals, type PoseName,
} from './data';
import { Helper, useHelper } from './Helper';
import { PackDialog, Toast, useToast } from './Overlays';
import { Pack } from './Pack';
import { EMPTY_VIEW, nextView } from './packView';
import { AdvancedFields, BreadthPicker, LocationInput, MainInput } from './RolePanel';
import { EXAMPLE_ROLES, Examples, RoleLibrary, RolePicker } from './RolePicker';
import { findLibraryRole, ROLE_LIBRARY, type LibraryRole } from './library';
import { SavedPanel, type SavedPack } from './SavedPanel';
import { addTitle, brief as plainBrief, buildPack, defaultSaveName, packMeta, packText, packTitle, type Brief } from './strings';

// localStorage keys, unchanged from the single-page version
const K_FORM = 'bs-form', K_BREADTH = 'bs-breadth', K_ROLE = 'bs-role';

/** The brief from the form as it was meant ("Brazil, Argentina" is two places), with the library's word on
    what kind of role it is where the title alone misleads. */
function brief(f: FormVals, breadth: Breadth, roleName: string): Brief {
  const b = plainBrief(plain(f), breadth, roleName);
  const fam = findLibraryRole(f.title)?.fam;
  return fam ? { ...b, fam } : b;
}

/** The pack, without a GitHub search that has nothing to filter on: it would match everyone there. */
const packOf = (b: Brief) => buildPack(b).filter((s) => s.id !== 'ghn' || s.q !== 'followers:>5');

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
  /** The form a shared link replaced. */
  replaced: FormVals | null;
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
  const s = readShared(location.hash);
  if (s) {
    const shared = mergeVals(EMPTY_FORM, { ...s, noin: s.noin === '1' });
    return { form: shared, breadth: isBreadth(s.breadth) ? s.breadth : 'bal', role: s.role ?? '', idle: 'hips', replaced: saved ? form : null };
  }
  const def = roleOf(role);
  return { form, breadth: isBreadth(b) ? b : 'bal', role, idle: def ? ROLE_FRED[def.fam][0] : 'hips', replaced: null };
}

export function App() {
  const [init] = useState(boot);
  const [form, setForm] = useState<FormVals>(init.form);
  const [breadth, setBreadth] = useState<Breadth>(init.breadth);
  const [roleName, setRoleName] = useState(init.role);
  const libRole = findLibraryRole(form.title);
  /** The form and role as they were before a preset or shared link replaced them. */
  const [undoTo, setUndoTo] = useState<{ form: FormVals; role: string } | null>(init.replaced && { form: init.replaced, role: '' });
  const [saveName, setSaveName] = useState('');
  const [dlg, setDlg] = useState({ text: '', n: 0 });
  const advRef = useRef<HTMLDetailsElement>(null);
  /** Goes up each time the pack goes from empty to ready, so the Copy button pulses once. */
  const [pulse, setPulse] = useState(0);
  const helper = useHelper(init.idle);
  const { react, setIdle, typing } = helper;
  const toast = useToast();
  const addSaved = useSaved((s) => s.add);
  const removeSaved = useSaved((s) => s.remove);

  const b = useMemo(() => brief(form, breadth, roleName), [form, breadth, roleName]);
  const pack = useMemo(() => packOf(b), [b]);

  // remember what changed since last time, so cards can show what's new
  const [view, setView] = useState(() => nextView(EMPTY_VIEW, pack));
  if (view.pack !== pack) setView(nextView(view, pack));

  // the form is remembered on every change, as before
  useEffect(() => { store.set(K_FORM, form); }, [form]);

  /* ---------- the live note under the headline ---------- */
  const live = useRef<HTMLSpanElement>(null);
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

  const hasPack = pack.length > 0;
  const hadPack = useRef(hasPack);
  useEffect(() => {
    if (hasPack && !hadPack.current) setPulse((n) => n + 1);
    hadPack.current = hasPack;
  }, [hasPack]);

  // a shared link has been read: tidy the address, and open the next one pasted into this tab
  useEffect(() => {
    clearShared();
    const onHash = () => { if (readShared(location.hash)) location.reload(); };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  /* ---------- actions ---------- */
  const activeRole = roleOf(roleName)?.title === form.title ? roleName : '';
  const title = pack.length ? packTitle(b) : 'Your string pack';

  /** Before a preset fills the form, keep a search the person wrote. An untouched preset isn't worth keeping. */
  const keep = useCallback(() => {
    const role = roleOf(roleName), lib = findLibraryRole(form.title);
    const preset = (role && role.title === form.title && role.must === form.must && role.nice === form.nice && role.exc === form.exc)
      || (lib && lib.inc === form.must && !form.nice && lib.exc === form.exc);
    if (!undoTo && !preset && (form.title.trim() || form.must.trim())) setUndoTo({ form, role: roleName });
  }, [undoTo, form, roleName]);
  const undo = () => {
    if (!undoTo) return;
    setForm(undoTo.form);
    setRoleName(undoTo.role);
    setUndoTo(null);
    react('Your search is back.', 'bounce');
  };

  const pickRole = useCallback((name: string) => {
    const v = roleOf(name);
    if (!v) return;
    keep();
    store.set(K_ROLE, name);
    const next = { ...form, title: v.title, must: v.must, nice: v.nice, exc: v.exc };
    const [p, c] = ROLE_FRED[v.fam];
    setRoleName(name);
    setForm(next);
    setIdle(p);
    const n = packOf(brief(next, breadth, name)).length;
    react(`${name}: ${n} strings ready. The best fits are on top.`, p, c);
  }, [form, breadth, react, setIdle, keep]);

  /** A role from the one-click library: titles, must-haves and exclusions; location and seniority stay. */
  const pickLib = (r: LibraryRole) => {
    const next = { ...form, title: r.title, must: r.inc, nice: '', exc: r.exc };
    const [p, c] = ROLE_FRED[r.fam ?? famOf(r.title)];
    keep();
    store.set(K_ROLE, '');
    setRoleName('');
    setForm(next);
    setIdle(p);
    const n = packOf(brief(next, breadth, '')).length;
    react(`${r.name}: ${n} strings ready. The best fits are on top.`, p, c);
  };

  const fillFromJd = (txt: string) => {
    if (!txt.trim()) { toast.show('Paste a job description first'); return; }
    const r = readJd(txt);
    if (!r.title && !r.skills.length) { toast.show('No job title or skills found in that text'); return; }
    const next = { ...form, title: r.title || form.title, must: r.skills.slice(0, 3).join(', '), nice: r.skills.slice(3, 7).join(', '), loc: form.loc || r.place || '', exc: form.exc || 'intern, student' };
    keep();
    store.set(K_ROLE, '');
    setRoleName('');
    setForm(next);
    react(`${packOf(brief(next, breadth, '')).length} strings ready from the job description. Check the role and skills.`, 'notes', 'notes');
  };

  const clear = () => {
    setUndoTo({ form, role: roleName });
    store.set(K_ROLE, '');
    setRoleName('');
    setForm(EMPTY_FORM);
    react('All clear. Who are we looking for?', 'bounce');
    requestAnimationFrame(() => document.getElementById('title')?.focus());
  };

  const chooseBreadth = (x: Breadth) => {
    if (x === breadth) return;
    setBreadth(x);
    store.set(K_BREADTH, x);
    const [msg, p, c] = BREADTH_SAY[x];
    react(msg, p, c);
  };

  const onField = <Key extends keyof FormVals>(key: Key, value: FormVals[Key]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setUndoTo(null);
    typing();
  };

  const onSuggest = (t: string) => {
    setForm((f) => ({ ...f, title: addTitle(f.title, t) }));
    react('Added. More titles, more people.', 'bounce');
  };

  const copyAll = () => {
    if (!pack.length) { toast.show('Pick a role first'); return; }
    const text = packText(title, breadth, plain(form).loc, pack);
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

  const copyLink = () => {
    const url = shareLink({ title: form.title, must: form.must, nice: form.nice, exc: form.exc, loc: form.loc, sen: form.sen, noin: form.noin ? '1' : '', breadth, role: activeRole });
    const blocked = () => toast.show('Your browser blocked copying');
    try { navigator.clipboard.writeText(url).then(() => toast.show('Link copied'), blocked); } catch { blocked(); }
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
    const br = isBreadth(s.breadth) ? s.breadth : 'bal';
    setBreadth(br);
    store.set(K_BREADTH, br);
    setRoleName(s.role || '');
    store.set(K_ROLE, s.role || '');
    setUndoTo(null);
    react('Loaded ' + s.name + '.', 'notes', 'notes');
  };

  const del = (s: SavedPack) => {
    removeSaved(s._id);
    toast.show('Deleted');
  };

  const openAdv = () => { if (advRef.current) advRef.current.open = true; };

  /* ---------- ⌘K palette: same groups and labels as before ---------- */
  useCommands('stringer', () => [
    ...ROLE_NAMES.map((k) => ({
      group: 'Roles',
      label: k,
      run: () => {
        pickRole(k);
        if (EXAMPLE_ROLES.includes(k)) jumpTo(document.getElementById('app'));
        else { openAdv(); requestAnimationFrame(() => jumpTo(document.querySelector(`#roles [data-role="${CSS.escape(k)}"]`))); }
      },
    })),
    ...ROLE_LIBRARY.flatMap((g) => g.roles.map((r) => ({ group: 'One-click roles', label: r.name + ' (' + g.label + ')', run: () => { pickLib(r); jumpTo(document.getElementById('app')); } }))),
    ...BREADTHS.map((x) => ({
      group: 'How wide',
      label: 'Make it ' + x.label.toLowerCase(),
      run: () => { chooseBreadth(x.id); jumpTo(document.querySelector(`#breadth [data-b="${x.id}"]`)); },
    })),
    { group: 'Actions', label: 'Save this search', run: save },
    ...(hasPack ? [{ group: 'Actions', label: 'Copy a link to this search', run: copyLink }] : []),
    ...(hasPack ? [{ group: 'Actions', label: 'Start over', run: clear }] : []),
    ...(undoTo ? [{ group: 'Actions', label: 'Undo and bring my search back', run: undo }] : []),
    { group: 'Actions', label: 'Copy the whole pack', run: copyAll },
    { group: 'Actions', label: 'Show advanced options', run: () => { openAdv(); requestAnimationFrame(() => jumpTo(advRef.current)); } },
  ]);

  const copyIcon = (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden><rect x="8" y="8" width="12" height="12" rx="2.5" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></svg>
  );

  return (
    <Shell site={site} helper={<Helper view={helper.view} />}>
      <div className="tool-card">
        <MainInput form={form} onField={onField} onSuggest={onSuggest} onJd={fillFromJd} />
        <LocationInput form={form} onField={onField} note={placeNote(form.loc, plain(form).loc)} />
        <Examples active={activeRole} onPick={pickRole} />
        <RoleLibrary active={libRole} onPick={pickLib} xrayUrl={(r) => shareLink({ net: r.nets[0], title: form.title, inc: form.must, exc: form.exc, loc: form.loc, noin: form.noin ? '1' : '' }, site.links.xray)} />
        <BreadthPicker breadth={breadth} onBreadth={chooseBreadth} />
        <Pack
          view={view}
          title={title}
          meta={pack.length ? packMeta(b, pack, breadth) : ''}
          live={
            <span className="live" id="live" ref={live}>
              <span className="dot" aria-hidden />
              <span id="liveText">{liveText}</span>
            </span>
          }
          actions={
            <div className="actions">
              <div className="actions-main">
                <button className="btn primary big" type="button" id="copyAll" onClick={copyAll} disabled={!hasPack} data-pulse={pulse || undefined} key={pulse}>
                  {copyIcon}
                  {hasPack ? `Copy all ${pack.length} strings` : 'Copy the whole pack'}
                </button>
              </div>
              <div className="actions-sub">
                <Toast msg={toast.msg} on={toast.on} />
              </div>
            </div>
          }
          tools={<SearchTools onCopyLink={hasPack ? copyLink : null} onUndo={undoTo ? undo : null} onClear={hasPack ? clear : null} />}
          onCopied={(s) => {
            toast.show('Copied: ' + s.name);
            react('Copied. Paste it straight in.', 'email', 'joy');
          }}
          onCopyBlocked={() => toast.show('Selected. Press Ctrl+C or ⌘C.')}
          onOpen={() => react('Opening it. Skim page one, then tune.', 'laptop', 'magnify')}
        />
        <details className="adv" ref={advRef}>
          <summary>
            Advanced options
            <span className="adv-sum">Skills, words to leave out, seniority and job description reader</span>
          </summary>
          <div className="adv-body">
            <AdvancedFields form={form} onField={onField} />
            <JdPanel onFill={fillFromJd} />
            <div className="adv-block">
              <RolePicker active={activeRole} onPick={pickRole} />
            </div>
          </div>
        </details>
      </div>
      <div className="below">
        <SavedPanel name={saveName} onName={setSaveName} onSave={save} onLoad={load} onDelete={del} />
        <p className="fine">Google reads only the first 32 words of a query, so the bars on Google strings fill up as you add terms and turn red past the limit. LinkedIn location is best set with its own filter, so it stays out of the LinkedIn strings.</p>
      </div>
      <PackDialog text={dlg.text} openN={dlg.n} />
    </Shell>
  );
}
