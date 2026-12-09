// The "Copied" message and the "whole pack" fallback dialog. The message sits in the Copy bar as a
// polite live region, so screen readers hear it; the dialog renders into <body>.
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export function useToast() {
  const [state, setState] = useState({ msg: '', on: false });
  const t = useRef<number>();
  const show = useCallback((msg: string) => {
    setState({ msg, on: true });
    clearTimeout(t.current);
    t.current = window.setTimeout(() => setState((s) => ({ ...s, on: false })), 2500);
  }, []);
  useEffect(() => () => clearTimeout(t.current), []);
  return { ...state, show };
}

export function Toast({ msg, on }: { msg: string; on: boolean }) {
  return <span className="toast" id="toast" role="status" aria-live="polite">{on ? msg : ''}</span>;
}

/** Shows `text` selected, ready to copy by hand, whenever `openN` goes up. */
export function PackDialog({ text, openN }: { text: string; openN: number }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (!openN || !dlg.current || !area.current) return;
    if (!dlg.current.open) dlg.current.showModal();
    area.current.focus();
    area.current.select();
  }, [openN]);
  return createPortal(
    <dialog id="packDlg" ref={dlg} aria-labelledby="packDlgH">
      <h3 id="packDlgH">The whole pack</h3>
      <p className="hint">Your browser blocked automatic copying. The text is selected, so press Ctrl+C or ⌘C.</p>
      <label className="sr-only" htmlFor="packText">The whole pack, as text</label>
      <textarea id="packText" readOnly value={text} ref={area} />
      <div className="btn-row end">
        <button className="btn primary" type="button" id="packClose" onClick={() => dlg.current?.close()}>Done</button>
      </div>
    </dialog>,
    document.body,
  );
}
