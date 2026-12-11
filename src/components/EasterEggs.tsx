import { useEffect, useState, useCallback } from 'react';
import ThemeToast, { type ToastMessage } from './ThemeToast';

const KONAMI = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
];

export default function EasterEggs() {
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const dismiss = useCallback(() => setToast(null), []);

  useEffect(() => {
    // Styled DevTools console Easter Egg
    console.log(
      '%c  /\\_/\\  \n ( o.o )  Hi, fellow developer!\n  > ^ <   Welcome to Namitha Singu\'s 3D Portfolio.',
      'color: #38bdf8; font-size: 13px; font-weight: 700; font-family: monospace; line-height: 1.4;'
    );
    console.log(
      '%cSecret clues:\n• Try typing "cat" anywhere on the page\n• Try the classic Konami code (↑ ↑ ↓ ↓ ← → ← → B A)\n• In the Skills section, press P, R, F, L, G, or Space on your keyboard!',
      'color: #a78bfa; font-size: 12px; font-family: monospace; line-height: 1.6;'
    );

    let konamiIdx = 0;
    let typedBuffer = '';

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      // Check Konami Code
      const expected = KONAMI[konamiIdx];
      if (e.key === expected || e.key.toLowerCase() === expected.toLowerCase()) {
        konamiIdx += 1;
        if (konamiIdx === KONAMI.length) {
          konamiIdx = 0;
          setToast({
            id: Date.now(),
            emoji: '🚀',
            title: 'Konami Code Unlocked!',
            description: 'You found the secret recruiter shortcut — thanks for exploring every detail!',
          });
        }
      } else {
        konamiIdx = e.key === KONAMI[0] ? 1 : 0;
      }

      // Check "cat" easter egg
      if (e.key.length === 1) {
        typedBuffer = (typedBuffer + e.key.toLowerCase()).slice(-3);
        if (typedBuffer === 'cat') {
          typedBuffer = '';
          setToast({
            id: Date.now(),
            emoji: '🐱',
            title: 'Meow! DevTools Clue Found',
            description: 'You unlocked the hidden cat Easter Egg. Also try the 3D Skill Keyboard!',
          });
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return <ThemeToast toast={toast} onDismiss={dismiss} />;
}
