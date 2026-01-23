import { useStore } from '../../store/useStore';
import { tours } from '../../data/tours';
import styles from './TourSelector.module.css';

export const TourSelector = () => {
  const { appState, selectedTourId, selectTour, language } = useStore();

  if (appState === 'landing') return null;

  const labels = {
    en: {
      title: 'Choose your experience',
      back: 'All tours',
    },
    es: {
      title: 'Elige tu experiencia',
      back: 'Todos los tours',
    },
  };

  const t = labels[language];

  return (
    <div className={styles.container}>
      {!selectedTourId && (
        <h2 className={styles.title}>{t.title}</h2>
      )}
      
      <div className={styles.buttons}>
        {selectedTourId ? (
          <button
            className={styles.backButton}
            onClick={() => selectTour(null)}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            {t.back}
          </button>
        ) : (
          tours.map((tour) => (
            <button
              key={tour.id}
              className={styles.tourButton}
              style={{ '--tour-color': tour.color } as React.CSSProperties}
              onClick={() => selectTour(tour.id)}
            >
              <span 
                className={styles.colorDot} 
                style={{ backgroundColor: tour.color }}
              />
              {language === 'es' ? tour.nameEs : tour.name}
            </button>
          ))
        )}
      </div>
    </div>
  );
};
