import { useEffect, useState } from 'react';
import { useStore } from '../../store/useStore';
import styles from './IntroOverlay.module.css';

export const IntroOverlay = () => {
  const { appState, isIntroComplete, setAppState, language } = useStore();
  const [visible, setVisible] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    if (appState !== 'landing') {
      setFadeOut(true);
      const timer = setTimeout(() => setVisible(false), 600);
      return () => clearTimeout(timer);
    }
  }, [appState]);

  if (!visible) return null;

  const handleExplore = () => {
    setAppState('selecting');
  };

  const content = {
    en: {
      title: 'Explore Quito',
      subtitle: 'before you hop on the bus',
      cta: 'Choose my tour',
      loading: 'Loading experience...',
    },
    es: {
      title: 'Explora Quito',
      subtitle: 'antes de subir al bus',
      cta: 'Elegir mi tour',
      loading: 'Cargando experiencia...',
    },
  };

  const t = content[language];

  return (
    <div className={`${styles.overlay} ${fadeOut ? styles.fadeOut : ''}`}>
      <div className={styles.content}>
        <h1 className={styles.title}>{t.title}</h1>
        <p className={styles.subtitle}>{t.subtitle}</p>
        
        {isIntroComplete ? (
          <button className={styles.cta} onClick={handleExplore}>
            {t.cta}
            <svg 
              width="20" 
              height="20" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2"
            >
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </button>
        ) : (
          <div className={styles.loader}>
            <div className={styles.loaderDot} />
            <div className={styles.loaderDot} />
            <div className={styles.loaderDot} />
          </div>
        )}
      </div>

      {/* Decorative elements */}
      <div className={styles.decorTop} />
      <div className={styles.decorBottom} />
    </div>
  );
};
