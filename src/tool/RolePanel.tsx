// The form, split in two: the main "Role or skills" box with "How wide" (always visible), and the
// rest (skills, exclusions, location, seniority) under Advanced options.
import { CITIES } from '../shared/jd';
import { pasteJd } from '../shared/JdPanel';
import { BREADTHS, BREADTH_HINT, COUNTRIES, type Breadth, type FormVals } from './data';
import { suggestions } from './strings';

type OnField = <K extends keyof FormVals>(key: K, value: FormVals[K]) => void;

const textProps = (form: FormVals, onField: OnField) => (key: Exclude<keyof FormVals, 'noin'>) => ({
  id: key,
  value: form[key],
  onChange: (e: { target: { value: string } }) => onField(key, e.target.value),
});

export function MainInput({ form, onField, onSuggest, onJd }: { form: FormVals; onField: OnField; onSuggest: (t: string) => void; onJd: (txt: string) => void }) {
  const text = textProps(form, onField);
  // a solutions engineer sells: software titles would bring back the wrong people
  const more = /\b(solutions?|sales|pre-?sales|customer) (engineer|architect|consultant)/i.test(form.title) ? [] : suggestions(form.title).slice(0, 3);
  return (
    <div className="field main-field">
      <label className="field-label big" htmlFor="title">Role or skills</label>
      <input type="text" {...text('title')} className="input-big" placeholder="e.g. Product Designer, UX Designer" autoComplete="off" aria-describedby="titleHint" enterKeyHint="done" onPaste={pasteJd(onJd)} />
      <p className="hint" id="titleHint">Add a few job titles, separated by commas. The first ones count most. Or paste a whole job description.</p>
      {more.length > 0 && (
        <div className="suggest" id="sugg">
          <span className="hint">Also try:</span>
          {more.map((t) => (
            <button key={t} type="button" className="chip add" data-sug={t} onClick={() => onSuggest(t)}>+ {t}</button>
          ))}
        </div>
      )}
    </div>
  );
}

/** Almost every search needs a place, so this sits in the main card. */
export function LocationInput({ form, onField, note }: { form: FormVals; onField: OnField; note: string }) {
  const text = textProps(form, onField);
  return (
    <div className="field loc-field">
      <label className="field-label" htmlFor="loc">Location</label>
      <input type="text" {...text('loc')} list="places" placeholder="e.g. Brazil, Argentina" autoComplete="off" aria-describedby="locHint" enterKeyHint="done" />
      <datalist id="places">
        {[...COUNTRIES, ...CITIES].map((c) => <option key={c} value={c} />)}
      </datalist>
      <p className="hint" id="locHint">{note ? note + ' On LinkedIn, use its own location filter.' : 'Optional. One place, or several with commas. On LinkedIn, use its own location filter.'}</p>
    </div>
  );
}

export function BreadthPicker({ breadth, onBreadth }: { breadth: Breadth; onBreadth: (b: Breadth) => void }) {
  return (
    <div className="field">
      <span className="field-label" id="breadthL">How wide</span>
      <div className="seg seg-wide" id="breadth" role="group" aria-labelledby="breadthL" aria-describedby="breadthHint">
        {BREADTHS.map((x) => (
          <button key={x.id} type="button" data-b={x.id} aria-pressed={x.id === breadth} onClick={() => onBreadth(x.id)}>
            <span>{x.label}</span><small>{x.small}</small>
          </button>
        ))}
      </div>
      <p className="hint" id="breadthHint">{BREADTH_HINT[breadth]}</p>
    </div>
  );
}

export function AdvancedFields({ form, onField }: { form: FormVals; onField: OnField }) {
  const text = textProps(form, onField);
  return (
    <fieldset className="adv-fields">
      <legend className="sr-only">Shape the search</legend>
      <div className="grid2">
        <div className="field">
          <label className="field-label" htmlFor="must">Must-have skills</label>
          <input type="text" {...text('must')} placeholder="Figma, design systems" autoComplete="off" aria-describedby="mustHint" />
          <p className="hint" id="mustHint">Most important first. Write “or” for either one: Go or Golang.</p>
        </div>
        <div className="field">
          <label className="field-label" htmlFor="nice">Nice to have</label>
          <input type="text" {...text('nice')} placeholder="prototyping, user research" autoComplete="off" aria-describedby="niceHint" />
          <p className="hint" id="niceHint">Any one of these is enough.</p>
        </div>
        <div className="field">
          <label className="field-label" htmlFor="exc">Leave out</label>
          <input type="text" {...text('exc')} placeholder="intern, student" autoComplete="off" aria-describedby="excHint" />
          <p className="hint" id="excHint">Pages with these words are skipped.</p>
        </div>
        <div className="field">
          <label className="field-label" htmlFor="sen">Seniority</label>
          <select {...text('sen')}>
            <option value="">Any</option>
            <option value="senior">Senior</option>
            <option value="lead">Lead / Staff</option>
            <option value="head">Head / Director</option>
          </select>
        </div>
      </div>
      <label className="check">
        <input type="checkbox" id="noin" checked={form.noin} onChange={(e) => onField('noin', e.target.checked)} />
        <span>Leave out India (the country and its main cities)</span>
      </label>
    </fieldset>
  );
}
