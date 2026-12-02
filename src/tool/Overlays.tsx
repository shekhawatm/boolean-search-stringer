// The toast and the "whole pack" fallback dialog. Both render into <body>, where the old page had them:
// the app window has a backdrop-filter, which would otherwise pin the fixed toast to the window.
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export function useToast() {
  const [state, setState] = useState({ msg: '', on: false });
  const t = useRef<number>();
  const show = useCallback((msg: string) => {
    setState({ msg, on: true });
    clearTimeout(t.current);
    t.current = window.setTimeout(() => setState((s) => ({ ...s, on: false })), 1800);
  }, []);
  useEffect(() => () => clearTimeout(t.current), []);
  return { ...state, show };
}

export function Toast({ msg, on }: { msg: string; on: boolean }) {
  return createPortal(<div className={on ? 'toast on' : 'toast'} id="toast" role="status">{msg}</div>, document.body);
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
    <dialog id="packDlg" ref={dlg}>
      <h3 style={{ margin: '0 0 4px', font: '700 18px var(--display)' }}>The whole pack</h3>
      <p className="hint" style={{ margin: '0 0 10px' }}>Your browser blocked automatic copying. The text is selected, so press Ctrl+C or ⌘C.</p>
      <textarea id="packText" readOnly value={text} ref={area} />
      <div className="row" style={{ justifyContent: 'flex-end', marginTop: 12 }}>
        <button className="btn p" type="button" id="packClose" onClick={() => dlg.current?.close()}>Done</button>
      </div>
    </dialog>,
    document.body,
  );
}
