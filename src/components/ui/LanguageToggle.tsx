import { useStore } from '../../store/useStore';
import styles from './LanguageToggle.module.css';

export const LanguageToggle = () => {
  const { language, setLanguage, appState } = useStore();

  if (appState === 'landing') return null;

  return (
    <div className={styles.container}>
      <button
        className={`${styles.button} ${language === 'en' ? styles.active : ''}`}
        onClick={() => setLanguage('en')}
      >
        EN
      </button>
      <button
        className={`${styles.button} ${language === 'es' ? styles.active : ''}`}
        onClick={() => setLanguage('es')}
      >
        ES
      </button>
    </div>
  );
};
