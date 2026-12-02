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
    <div className="panel">
      <p className="ptitle">Saved packs</p>
      <div className="row" style={{ marginTop: 10 }}>
        <input type="text" id="sname" placeholder="Name, e.g. Designer LATAM" style={{ flex: 1, minWidth: 150 }} autoComplete="off" value={name} onChange={(e) => onName(e.target.value)} />
        <button className="btn" type="button" id="save" onClick={onSave}>Save</button>
      </div>
      <div id="savedList" style={{ marginTop: 8 }}>
        {saved.length
          ? saved.map((s) => <SavedRow key={s._id} s={s} onLoad={onLoad} onDelete={onDelete} />)
          : <div className="hint">Nothing saved yet.</div>}
      </div>
      <div className="hint">Saved in this browser.</div>
    </div>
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
    <div className="saved">
      <div><b>{s.name ?? ''}</b><span> · {isBreadth(s.breadth) ? BNAME[s.breadth] : ''}</span></div>
      <div className="row">
        <button className="chip" type="button" onClick={() => onLoad(s)}>Load</button>
        <button className={armed ? 'chip danger armed' : 'chip danger'} type="button" onClick={del}>{armed ? 'Click to confirm' : 'Delete'}</button>
      </div>
    </div>
  );
}
