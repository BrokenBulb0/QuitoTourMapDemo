import { useStore } from '../../store/useStore';
import { getTourById } from '../../data/tours';
import styles from './TourPanel.module.css';

const experienceIcons: Record<string, string> = {
  culture: '🎭',
  history: '🏛️',
  views: '🏔️',
  complete: '⭐',
};

const emotionalTagLabels = {
  en: {
    'must-see': '✨ Must See',
    'historic': '🏛️ Historic',
    'iconic': '📸 Iconic',
    'panoramic': '🌄 Panoramic',
    'cultural': '🎭 Cultural',
  },
  es: {
    'must-see': '✨ Imperdible',
    'historic': '🏛️ Histórico',
    'iconic': '📸 Icónico',
    'panoramic': '🌄 Panorámico',
    'cultural': '🎭 Cultural',
  },
};

export const TourPanel = () => {
  const { selectedTourId, selectedStopId, selectStop, language } = useStore();
  
  if (!selectedTourId) return null;
  
  const tour = getTourById(selectedTourId);
  if (!tour) return null;

  const labels = {
    en: {
      duration: 'Duration',
      minutes: 'min',
      stops: 'stops',
      experience: 'Experience',
      viewExperience: 'View Experience',
      buyTicket: 'Buy Ticket',
      from: 'From',
    },
    es: {
      duration: 'Duración',
      minutes: 'min',
      stops: 'paradas',
      experience: 'Experiencia',
      viewExperience: 'Ver Experiencia',
      buyTicket: 'Comprar Ticket',
      from: 'Desde',
    },
  };

  const t = labels[language];
  const tagLabels = emotionalTagLabels[language];

  const selectedStop = selectedStopId 
    ? tour.stops.find(s => s.id === selectedStopId) 
    : null;

  return (
    <div className={styles.panel}>
      {/* Tour header */}
      <div className={styles.header} style={{ borderColor: tour.color }}>
        <h2 className={styles.tourName}>
          {language === 'es' ? tour.nameEs : tour.name}
        </h2>
        <div className={styles.meta}>
          <span className={styles.metaItem}>
            🕐 {tour.duration} {t.minutes}
          </span>
          <span className={styles.metaItem}>
            📍 {tour.stops.length} {t.stops}
          </span>
          <span className={styles.metaItem}>
            {experienceIcons[tour.experienceType]} {t.experience}
          </span>
        </div>
        <p className={styles.description}>
          {language === 'es' ? tour.descriptionEs : tour.description}
        </p>
      </div>

      {/* Stops list or selected stop detail */}
      {selectedStop ? (
        <StopDetail 
          stop={selectedStop} 
          tourColor={tour.color}
          onClose={() => selectStop(null)}
          language={language}
          tagLabels={tagLabels}
        />
      ) : (
        <div className={styles.stopsList}>
          {tour.stops.map((stop) => (
            <button
              key={stop.id}
              className={styles.stopItem}
              onClick={() => selectStop(stop.id)}
            >
              <span 
                className={styles.stopNumber}
                style={{ backgroundColor: tour.color }}
              >
                {stop.order}
              </span>
              <div className={styles.stopInfo}>
                <span className={styles.stopName}>
                  {language === 'es' ? stop.nameEs : stop.name}
                </span>
                <span className={styles.stopTag}>
                  {tagLabels[stop.emotionalTag]}
                </span>
              </div>
              <svg 
                className={styles.chevron}
                width="16" 
                height="16" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2"
              >
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>
          ))}
        </div>
      )}

      {/* CTA */}
      <div className={styles.cta}>
        <div className={styles.price}>
          <span className={styles.priceLabel}>{t.from}</span>
          <span className={styles.priceValue}>${tour.price}</span>
        </div>
        <button 
          className={styles.ctaButton}
          style={{ backgroundColor: tour.color }}
        >
          {t.buyTicket}
        </button>
      </div>
    </div>
  );
};

interface StopDetailProps {
  stop: NonNullable<ReturnType<typeof getTourById>>['stops'][0];
  tourColor: string;
  onClose: () => void;
  language: 'en' | 'es';
  tagLabels: Record<string, string>;
}

const StopDetail = ({ stop, tourColor, onClose, language, tagLabels }: StopDetailProps) => {
  const labels = {
    en: { time: 'Stop time', minutes: 'min' },
    es: { time: 'Tiempo de parada', minutes: 'min' },
  };
  const t = labels[language];

  return (
    <div className={styles.stopDetail}>
      <button className={styles.closeDetail} onClick={onClose}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M19 12H5M12 19l-7-7 7-7" />
        </svg>
      </button>
      
      <div 
        className={styles.stopImage}
        style={{ 
          backgroundColor: `${tourColor}20`,
          borderColor: tourColor 
        }}
      >
        {/* Placeholder for actual image */}
        <span className={styles.imagePlaceholder}>📸</span>
      </div>
      
      <h3 className={styles.stopDetailName}>
        {language === 'es' ? stop.nameEs : stop.name}
      </h3>
      
      <span 
        className={styles.stopDetailTag}
        style={{ backgroundColor: `${tourColor}20`, color: tourColor }}
      >
        {tagLabels[stop.emotionalTag]}
      </span>
      
      <p className={styles.stopDetailDesc}>
        {language === 'es' ? stop.descriptionEs : stop.description}
      </p>
      
      <div className={styles.stopDetailMeta}>
        <span>🕐 {t.time}: {stop.duration} {t.minutes}</span>
      </div>
    </div>
  );
};
