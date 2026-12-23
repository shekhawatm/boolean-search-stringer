// The string pack: a short header, the big "Copy the whole pack" bar, the best-fit cards, and the
// rest tucked under "More strings". Each card has its own Copy and Open buttons.
import { Fragment, useLayoutEffect, useRef, type ReactNode } from 'react';
import { Brand } from '../shared/brands';
import { FredBot } from '../shared/FredBot';
import { safeUrl } from '../shared/util';
import { restartClass } from './anim';
import type { CardState, PackView } from './packView';
import { highlight, isBest, whyText, words, type PackItem } from './strings';

/** The network logo shown before each string's name. */
const CARD_LOGO: Record<string, string> = { lir: 'linkedin', lis: 'linkedin', xli: 'linkedin', ghn: 'github', xgh: 'github', xso: 'stackoverflow', xpf: 'dribbble', xx: 'x', xcv: 'google' };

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
  /** The live note ("2 strings updated just now"). */
  live: ReactNode;
  /** The Copy bar, drawn between the header and the cards. */
  actions: ReactNode;
  /** Undo and copy link, under the Copy bar. */
  tools: ReactNode;
}

export function Pack({ view, title, meta, live, actions, tools, ...cardActions }: Props) {
  const best = view.pack.filter(isBest), more = view.pack.filter((s) => !isBest(s));
  const card = (s: PackItem, i: number) => (
    <Card key={`${view.layout}:${s.id}`} s={s} i={i} st={view.cards[s.id]} {...cardActions} />
  );
  return (
    <div className="result pack">
      <div className="result-head">
        <h2 className="field-label" id="packTitle">{title}</h2>
        {live}
      </div>
      {view.pack.length > 0 && <p className="hint" id="packMeta">{meta}</p>}
      {actions}
      {tools}
      <div className="scards" id="best">
        {view.pack.length ? best.map(card) : (
          <div className="empty">
            <FredBot size={44} />
            <p>Type a job title above, or tap an example. Every string for it appears here as you type.</p>
          </div>
        )}
      </div>
      {more.length > 0 && (
        <details className="more" id="moreBox">
          <summary id="moreSum">{`${more.length} more string${more.length === 1 ? '' : 's'}, less useful for this role`}</summary>
          <div className="scards" id="more">{more.map(card)}</div>
        </details>
      )}
    </div>
  );
}

function Card({ s, i, st, onCopied, onCopyBlocked, onOpen }: CardActions & { s: PackItem; i: number; st: CardState | undefined }) {
  const el = useRef<HTMLElement>(null);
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

  const hId = `h-${s.id}`;
  return (
    <article ref={el} className={`scard${best ? ' best' : ''}${ver ? ' changed' : ' enter'}`} data-id={s.id} aria-labelledby={hId} style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}>
      <div className="ch">
        {CARD_LOGO[s.id] && <span className="scard-ic"><Brand k={CARD_LOGO[s.id]} /></span>}
        <h3 id={hId}>{s.name}</h3>
        {best && <span className="badge best">Best fit</span>}
        <span className="badge">{s.where}</span>
        <span className="badge upd" aria-hidden>Updated</span>
        <span className="mt">
          {s.google
            ? <span className={over ? 'meter warn' : 'meter'}>{w} of 32 words</span>
            : <span className="meter">{s.q.length} characters</span>}
        </span>
      </div>
      {s.google && <div className={over ? 'bar over' : 'bar'} aria-hidden><i style={{ width: `${Math.min(100, (w / 32) * 100)}%` }} /></div>}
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
      <div className="btn-row">
        <button className={s.url ? 'btn sm' : 'btn sm primary'} type="button" data-copy={s.id} onClick={copy} aria-label={'Copy ' + s.name}>Copy</button>
        {s.url && <a className="btn sm primary" data-open={s.id} href={safeUrl(s.url)} target="_blank" rel="noopener noreferrer" onClick={onOpen}>{s.label}</a>}
        {s.url2 && <a className="btn sm" data-open2={s.id} href={safeUrl(s.url2)} target="_blank" rel="noopener noreferrer" onClick={onOpen}>{s.label2}</a>}
      </div>
    </article>
  );
}
