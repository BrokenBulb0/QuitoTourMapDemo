import { useState, useEffect } from 'react';
import { useStore } from '../../store/useStore';
import { useMobile } from '../../hooks/useMobile';
import styles from './HelpHint.module.css';

export const HelpHint = () => {
  const { appState, selectedTourId, language } = useStore();
  const { isTouch } = useMobile();
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (appState === 'selecting' && !selectedTourId && !dismissed) {
      const timer = setTimeout(() => setVisible(true), 2000);
      return () => clearTimeout(timer);
    } else {
      setVisible(false);
    }
  }, [appState, selectedTourId, dismissed]);

  if (!visible) return null;

  const hints = {
    en: {
      touch: 'Drag to rotate • Pinch to zoom',
      mouse: 'Drag to rotate • Scroll to zoom',
      dismiss: 'Got it',
    },
    es: {
      touch: 'Arrastra para rotar • Pellizca para zoom',
      mouse: 'Arrastra para rotar • Scroll para zoom',
      dismiss: 'Entendido',
    },
  };

  const t = hints[language];

  return (
    <div className={styles.hint}>
      <span>{isTouch ? t.touch : t.mouse}</span>
      <button 
        className={styles.dismiss}
        onClick={() => setDismissed(true)}
      >
        {t.dismiss}
      </button>
    </div>
  );
};
