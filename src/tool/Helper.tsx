// Fred beside the title, with one short line from him. useHelper() owns his state; the tool calls
// helper.react(message, pose, clip) when something happens. Poses and clips from the old image Fred
// now map to two moods: a head tilt while you type and a small bounce when something good happens.
// No idle loops: he only reacts.
import { useCallback, useEffect, useRef, useState } from 'react';
import { FredBot, type FredMood } from '../shared/FredBot';
import { restartClass } from './anim';
import { FIRST_SAY, TIPS, type PoseName } from './data';

export interface HelperApi {
  /** Say something. A pose or clip means "something happened", so Fred bounces. */
  react: (msg: string, pose?: PoseName, clip?: string | null) => void;
  /** Kept for the callers; the SVG Fred has no idle poses. */
  setIdle: (p: PoseName) => void;
  /** Someone is typing in the form. */
  typing: () => void;
  view: HelperView;
}

interface HelperView {
  say: string;
  popN: number;
  mood: FredMood;
  onClick: () => void;
}

export function useHelper(_initialIdle: PoseName): HelperApi {
  const [say, setSay] = useState(FIRST_SAY);
  const [popN, setPopN] = useState(0);
  const [mood, setMood] = useState<FredMood>('idle');
  const moodT = useRef<number>();
  const tipI = useRef(0);

  const moodFor = useCallback((m: FredMood, ms: number) => {
    setMood(m);
    clearTimeout(moodT.current);
    moodT.current = window.setTimeout(() => setMood('idle'), ms);
  }, []);

  const react = useCallback((msg: string, p?: PoseName, c?: string | null) => {
    setSay(msg);
    setPopN((n) => n + 1);
    if (p || c) moodFor('happy', 700);
  }, [moodFor]);

  const setIdle = useCallback((_p: PoseName) => {}, []);
  const typing = useCallback(() => moodFor('tilt', 900), [moodFor]);

  useEffect(() => () => clearTimeout(moodT.current), []);

  const onClick = () => {
    const [msg, p] = TIPS[tipI.current++ % TIPS.length];
    react(msg, p);
  };

  return { react, setIdle, typing, view: { say, popN, mood, onClick } };
}

export function Helper({ view }: { view: HelperView }) {
  const { say, popN, mood, onClick } = view;
  const bubble = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (popN) restartClass(bubble.current, 'pop'); }, [popN]);
  return (
    <div className="helper">
      <button type="button" className="fred-btn" onClick={onClick} aria-label="Fred, your sourcing helper. Press for a tip.">
        <FredBot mood={mood} size={72} />
      </button>
      <p className="bubble" id="say" ref={bubble} aria-live="polite">{say}</p>
    </div>
  );
}
