// Fred beside the title: his image poses, animated clips and a speech bubble. useHelper() owns his state;
// the tool calls helper.react(message, pose, clip) when something happens.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { preloadClipsWhenIdle, useFred } from '../shared/fred';
import { reduced, restartClass } from './anim';
import { CLIPS, FIRST_SAY, IDLE, POSES, TIPS, type PoseName } from './data';

export interface HelperApi {
  /** Say something, optionally strike a pose for a few seconds and play a clip. */
  react: (msg: string, pose?: PoseName, clip?: string | null) => void;
  /** The pose Fred falls back to. */
  setIdle: (p: PoseName) => void;
  /** Someone is typing in the form. */
  typing: () => void;
  view: HelperView;
}

interface HelperView {
  say: string;
  popN: number;
  pose: PoseName;
  hopN: number;
  fred: ReturnType<typeof useFred>;
  onClick: () => void;
  onDoubleClick: () => void;
}

export function useHelper(initialIdle: PoseName): HelperApi {
  const fred = useFred();
  const { play } = fred;
  const [say, setSay] = useState(FIRST_SAY);
  const [popN, setPopN] = useState(0);
  const [pose, setPose] = useState<PoseName>(initialIdle);
  const [hopN, setHopN] = useState(0);
  const idle = useRef<PoseName>(initialIdle);
  const busyUntil = useRef(0);
  const poseT = useRef<number>();
  const typingT = useRef<number>();
  const tipI = useRef(0);

  const clip = useCallback((name: string): boolean => {
    if (reduced || !CLIPS[name] || document.hidden) return false;
    play(name, CLIPS[name]);
    busyUntil.current = Date.now() + CLIPS[name];
    return true;
  }, [play]);

  const react = useCallback((msg: string, p?: PoseName, c?: string | null) => {
    setSay(msg);
    setPopN((n) => n + 1);
    if (p) {
      setPose(p);
      if (!reduced) setHopN((n) => n + 1);
      clearTimeout(poseT.current);
      poseT.current = window.setTimeout(() => setPose(idle.current), 3200);
    }
    if (c) clip(c);
  }, [clip]);

  const setIdle = useCallback((p: PoseName) => { idle.current = p; }, []);

  const typing = useCallback(() => {
    setPose('laptop');
    clearTimeout(typingT.current);
    typingT.current = window.setTimeout(() => setPose(idle.current), 1400);
  }, []);

  useEffect(() => preloadClipsWhenIdle(['wave', ...Object.keys(CLIPS)]), []);

  // now and then, when nothing else is going on, Fred does a little something
  useEffect(() => {
    let idleI = 0;
    const t = window.setInterval(() => {
      if (!document.hidden && Date.now() > busyUntil.current + 8000) clip(IDLE[idleI++ % IDLE.length]);
    }, 20000);
    return () => {
      clearInterval(t);
      clearTimeout(poseT.current);
      clearTimeout(typingT.current);
    };
  }, [clip]);

  const onClick = () => {
    const [msg, p] = TIPS[tipI.current++ % TIPS.length];
    react(msg, p, 'wave');
  };
  const onDoubleClick = () => { clip('upside'); };

  return { react, setIdle, typing, view: { say, popN, pose, hopN, fred, onClick, onDoubleClick } };
}

export function Helper({ view }: { view: HelperView }) {
  const { say, popN, pose, hopN, fred, onClick, onDoubleClick } = view;
  const bubble = useRef<HTMLParagraphElement>(null);

  useLayoutEffect(() => { if (popN) restartClass(bubble.current, 'pop'); }, [popN]);
  useLayoutEffect(() => { if (hopN) restartClass(fred.hostRef.current, 'hop'); }, [hopN, fred.hostRef]);

  return (
    <div className="helper">
      <p className="bubble" id="say" ref={bubble} aria-live="polite">{say}</p>
      <button type="button" className="fred" id="fred" aria-label="Fred, your sourcing helper. Press for a tip." ref={fred.hostRef} onClick={onClick} onDoubleClick={onDoubleClick}>
        {POSES.map((k) => (
          <img key={k} className={k === pose ? 'pose on' : 'pose'} alt="" data-k={k} src={`fred/pose-${k}.webp`} decoding="async" />
        ))}
        <img className="clip" alt="" hidden ref={fred.clipRef} />
      </button>
    </div>
  );
}
