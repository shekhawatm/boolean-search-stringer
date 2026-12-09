// "Saved packs": name and save the current pack, then load or delete saved ones (delete asks twice).
import { useEffect, useRef, useState } from 'react';
import { useSavedFor } from '../shared/savedSearches';
import { BNAME, isBreadth, type StringerPayload } from './data';

export type SavedPack = StringerPayload & { _id: string; _name: string };

interface Props {
  name: string;
  onName: (v: string) => void;
  onSave: () => void;
  onLoad: (s: SavedPack) => void;
  onDelete: (s: SavedPack) => void;
}

export function SavedPanel({ name, onName, onSave, onLoad, onDelete }: Props) {
  const saved = useSavedFor<StringerPayload>('stringer');
  return (
    <details className="card fold" open={saved.length > 0 || undefined}>
      <summary className="card-title">Saved packs{saved.length ? ` (${saved.length})` : ''}</summary>
      <form className="save-row" onSubmit={(e) => { e.preventDefault(); onSave(); }}>
        <label className="sr-only" htmlFor="sname">Name for this pack</label>
        <input type="text" id="sname" placeholder="Name it, e.g. Designer LATAM" autoComplete="off" maxLength={80} value={name} onChange={(e) => onName(e.target.value)} />
        <button className="btn" type="submit" id="save">Save</button>
      </form>
      <div id="savedList">
        {saved.length ? (
          <ul className="saved-list">
            {saved.map((s) => <SavedRow key={s._id} s={s} onLoad={onLoad} onDelete={onDelete} />)}
          </ul>
        ) : <p className="hint">Nothing saved yet. Saved packs stay in this browser only.</p>}
      </div>
    </details>
  );
}

function SavedRow({ s, onLoad, onDelete }: { s: SavedPack; onLoad: (s: SavedPack) => void; onDelete: (s: SavedPack) => void }) {
  const [armed, setArmed] = useState(false);
  const t = useRef<number>();
  useEffect(() => () => clearTimeout(t.current), []);

  const del = () => {
    if (!armed) {
      setArmed(true);
      t.current = window.setTimeout(() => setArmed(false), 3000);
      return;
    }
    onDelete(s);
  };

  return (
    <li className="saved">
      <span className="saved-name"><b>{s.name ?? ''}</b><span>{isBreadth(s.breadth) ? BNAME[s.breadth] : ''}</span></span>
      <span className="saved-btns">
        <button className="chip" type="button" onClick={() => onLoad(s)}>Load</button>
        <button className={armed ? 'chip danger armed' : 'chip danger'} type="button" onClick={del}>{armed ? 'Press again to delete' : 'Delete'}</button>
      </span>
    </li>
  );
}
