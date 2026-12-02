// "The role" panel: titles (with suggested extra titles), skills, exclusions, location, seniority and breadth.
import { BREADTHS, BREADTH_HINT, COUNTRIES, type Breadth, type FormVals } from './data';
import { suggestions } from './strings';

interface Props {
  form: FormVals;
  breadth: Breadth;
  onField: <K extends keyof FormVals>(key: K, value: FormVals[K]) => void;
  onSuggest: (title: string) => void;
  onBreadth: (b: Breadth) => void;
}

export function RolePanel({ form, breadth, onField, onSuggest, onBreadth }: Props) {
  const text = (key: Exclude<keyof FormVals, 'noin'>) => ({
    id: key,
    value: form[key],
    onChange: (e: { target: { value: string } }) => onField(key, e.target.value),
  });
  const bi = BREADTHS.findIndex((x) => x.id === breadth);

  return (
    <div className="panel">
      <p className="ptitle">The role</p>
      <label htmlFor="title">Job titles</label>
      <input type="text" {...text('title')} placeholder="Product Designer, UX Designer" autoComplete="off" />
      <div className="hint">Separate with commas. The first ones count most.</div>
      <div className="row" id="sugg" style={{ marginTop: 8 }}>
        {suggestions(form.title).map((t) => (
          <button key={t} type="button" className="chip add" data-sug={t} onClick={() => onSuggest(t)}>{t}</button>
        ))}
      </div>

      <label htmlFor="must">Must-have skills</label>
      <input type="text" {...text('must')} placeholder="Figma, design systems" autoComplete="off" />
      <div className="hint">Most important first. Use | for either: Go | Golang.</div>

      <label htmlFor="nice">Nice-to-have <span style={{ fontWeight: 400 }}>· any one is enough</span></label>
      <input type="text" {...text('nice')} placeholder="prototyping, user research" autoComplete="off" />

      <label htmlFor="exc">Exclude</label>
      <input type="text" {...text('exc')} placeholder="intern, student" autoComplete="off" />

      <div className="row" style={{ gap: 12 }}>
        <div style={{ flex: '1 1 150px' }}>
          <label htmlFor="loc">Location</label>
          <input type="text" {...text('loc')} list="places" placeholder="Brazil | Argentina" autoComplete="off" />
        </div>
        <div style={{ flex: '1 1 120px' }}>
          <label htmlFor="sen">Seniority</label>
          <select {...text('sen')}>
            <option value="">Any</option>
            <option value="senior">Senior</option>
            <option value="lead">Lead / Staff</option>
            <option value="head">Head / Director</option>
          </select>
        </div>
      </div>
      <datalist id="places">
        {COUNTRIES.map((c) => <option key={c} value={c} />)}
      </datalist>
      <label className="check">
        <input type="checkbox" id="noin" checked={form.noin} onChange={(e) => onField('noin', e.target.checked)} /> Leave out India (country and main cities)
      </label>

      <label htmlFor="breadth">How wide</label>
      <div className="breadth" id="breadth" role="group" aria-label="How wide">
        <span className="thumb" id="thumb" style={{ transform: `translateX(${bi * 100}%)` }} />
        {BREADTHS.map((x) => (
          <button key={x.id} type="button" data-b={x.id} className={x.id === breadth ? 'on' : undefined} onClick={() => onBreadth(x.id)}>
            {x.label}<small>{x.small}</small>
          </button>
        ))}
      </div>
      <div className="hint" id="breadthHint">{BREADTH_HINT[breadth]}</div>
    </div>
  );
}
