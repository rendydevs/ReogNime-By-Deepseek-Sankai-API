import { Capacitor } from '@capacitor/core';
import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { LogoMark } from './Logo';

const INTRO_KEY = 'reognime-intro-v1';
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

type Phase = 'checking' | 'visible' | 'leaving' | 'done';

export function BootSplash() {
  const [phase, setPhase] = useState<Phase>('checking');
  const timers = useRef<number[]>([]);

  const finish = useCallback(() => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current = [];
    document.documentElement.classList.remove('is-booting');
    try {
      sessionStorage.setItem(INTRO_KEY, '1');
    } catch {}
    setPhase('done');
  }, []);

  useLayoutEffect(() => {
    if (typeof window === 'undefined') {
      setPhase('done');
      return;
    }

    let seen = false;
    try {
      seen = sessionStorage.getItem(INTRO_KEY) === '1';
    } catch {}

    if (Capacitor.isNativePlatform() || seen || window.matchMedia(REDUCED_MOTION).matches) {
      setPhase('done');
      return;
    }

    setPhase('visible');
    document.documentElement.classList.add('is-booting');
    timers.current = [
      window.setTimeout(() => setPhase('leaving'), 1_050),
      window.setTimeout(finish, 1_680),
    ];

    return () => {
      timers.current.forEach((timer) => window.clearTimeout(timer));
      timers.current = [];
      document.documentElement.classList.remove('is-booting');
    };
  }, [finish]);

  if (phase === 'checking' || phase === 'done') return null;

  return (
    <div
      className={`boot-splash ${phase === 'leaving' ? 'is-leaving' : ''}`}
      role="status"
      aria-label="Memuat ReogNime"
    >
      <div className="boot-glow" aria-hidden="true" />
      <div className="boot-center">
        <div className="boot-brand">
          <LogoMark className="boot-logo-mark" />
          <div className="boot-brand-copy">
            <span className="boot-word" aria-hidden="true">
              <span>Reog</span><span className="boot-word-accent">Nime</span>
            </span>
            <span className="boot-kana" lang="ja">れおぐ</span>
          </div>
        </div>
        <span className="boot-rule" aria-hidden="true"><span /></span>
        <span className="boot-caption">Anime sub Indo · katalog &amp; peringkat</span>
      </div>
      <button type="button" className="boot-skip" onClick={finish}>
        Lewati intro
      </button>
      <span className="boot-corner boot-corner-left" aria-hidden="true">R / 01</span>
      <span className="boot-corner boot-corner-right" aria-hidden="true">SUB INDO</span>
    </div>
  );
}
