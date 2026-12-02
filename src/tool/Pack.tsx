// The string pack: a header with "Copy the whole pack", the best-fit cards, and the rest tucked under "More strings".
import { Fragment, useLayoutEffect, useRef } from 'react';
import { safeUrl } from '../shared/util';
import { restartClass } from './anim';
import type { CardState, PackView } from './packView';
import { highlight, isBest, whyText, words, type PackItem } from './strings';

export interface CardActions {
  /** The string is on the clipboard. */
  onCopied: (s: PackItem) => void;
  /** Copying was blocked; the string has been selected instead. */
  onCopyBlocked: () => void;
  /** An "Open in …" link was followed. */
  onOpen: () => void;
}

interface Props extends CardActions {
  view: PackView;
  title: string;
  meta: string;
  onCopyAll: () => void;
}

export function Pack({ view, title, meta, onCopyAll, ...actions }: Props) {
  const best = view.pack.filter(isBest), more = view.pack.filter((s) => !isBest(s));
  const card = (s: PackItem, i: number) => (
    <Card key={`${view.layout}:${s.id}`} s={s} i={i} st={view.cards[s.id]} {...actions} />
  );
  return (
    <div>
      <div className="packhead">
        <div><h2 id="packTitle">{title}</h2><div className="meta" id="packMeta">{meta}</div></div>
        <button className="btn p" type="button" id="copyAll" onClick={onCopyAll}>Copy the whole pack</button>
      </div>
      <div className="cards" id="best">
        {view.pack.length
          ? best.map(card)
          : <div className="empty">Pick a role above, or type a job title, and the pack appears here.</div>}
      </div>
      <details className="more" id="moreBox" hidden={!more.length}>
        <summary id="moreSum">{view.pack.length ? `${more.length} more string${more.length === 1 ? '' : 's'}, less useful for this role` : 'More strings'}</summary>
        <div className="cards" id="more">{more.map(card)}</div>
      </details>
      <p className="foot">Google reads only the first 32 words of a query, so the bars on Google strings fill up as you add terms and turn amber past the limit. LinkedIn location is best set with its own filter, so it stays out of the LinkedIn strings.</p>
    </div>
  );
}

function Card({ s, i, st, onCopied, onCopyBlocked, onOpen }: CardActions & { s: PackItem; i: number; st: CardState | undefined }) {
  const el = useRef<HTMLDivElement>(null);
  const out = useRef<HTMLDivElement>(null);
  const ver = st?.ver ?? 0;
  const best = s.r >= 3;
  const w = words(s.q);
  const over = w > 32;

  // a string that just changed flashes "Updated" again, even if it was already showing
  useLayoutEffect(() => {
    if (ver) restartClass(el.current, 'changed');
  }, [ver]);

  const copy = () => {
    const done = () => {
      onCopied(s);
      restartClass(out.current, 'flash');
    };
    const blocked = () => {
      const o = out.current;
      const sel = getSelection();
      if (o && sel) {
        const r = document.createRange();
        r.selectNodeContents(o);
        sel.removeAllRanges();
        sel.addRange(r);
      }
      onCopyBlocked();
    };
    try {
      navigator.clipboard.writeText(s.q).then(done, blocked);
    } catch {
      blocked();
    }
  };

  return (
    <div ref={el} className={`card${best ? ' best' : ''}${ver ? ' changed' : ' enter'}`} data-id={s.id} style={{ animationDelay: `${Math.min(i, 8) * 55}ms` }}>
      <div className="ch">
        <h3>{s.name}</h3>
        {best && <span className="badge">Best fit</span>}
        <span className="badge where">{s.where}</span>
        <span className="badge upd">Updated</span>
        <span className="mt">
          {s.google
            ? <span className={over ? 'meter warn' : 'meter'}>{w} of 32 words</span>
            : <span className="meter">{s.q.length} characters</span>}
        </span>
      </div>
      {s.google && <div className={over ? 'bar over' : 'bar'}><i style={{ width: `${Math.min(100, (w / 32) * 100)}%` }} /></div>}
      <p className="why">{whyText(s)}</p>
      <div className="out" id={`o-${s.id}`} ref={out}>
        {/* keyed by version so every piece is new and newly marked words replay their fade */}
        <Fragment key={ver}>
          {highlight(s.q, st?.prev ?? null).map((g, j) => {
            const inner = g.cls ? <span className={g.cls}>{g.text}</span> : g.text;
            return g.mark ? <mark key={j}>{inner}</mark> : <Fragment key={j}>{inner}</Fragment>;
          })}
        </Fragment>
      </div>
      <div className="row">
        <button className={s.url ? 'btn sm' : 'btn sm p'} type="button" data-copy={s.id} onClick={copy}>Copy</button>
        {s.url && <a className="btn sm p" data-open={s.id} href={safeUrl(s.url)} target="_blank" rel="noopener noreferrer" onClick={onOpen}>{s.label}</a>}
        {s.url2 && <a className="btn sm" data-open2={s.id} href={safeUrl(s.url2)} target="_blank" rel="noopener noreferrer" onClick={onOpen}>{s.label2}</a>}
      </div>
    </div>
  );
}
