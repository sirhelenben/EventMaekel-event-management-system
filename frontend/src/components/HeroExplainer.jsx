import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { localizedCategoryName } from '../utils/localize';

function HeroExplainer({ eventsWithPhotos = [] }) {
  const { t, i18n } = useTranslation();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (eventsWithPhotos.length < 2) return;
    const interval = setInterval(() => {
      setIndex((i) => (i + 1) % eventsWithPhotos.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [eventsWithPhotos.length]);

  const current = eventsWithPhotos[index];

  return (
    <div className="min-h-[calc(100vh-64px)] flex flex-col sm:flex-row items-center gap-6 mb-8 py-8 sm:py-0">
      {/* Left: headline, subtext, CTAs */}
      <div className="w-full sm:flex-1 flex flex-col justify-center">
        <h1 className="font-display text-3xl sm:text-4xl text-ink dark:text-paper mb-3 leading-tight">
          {t('home.heroLine1')}<br />{t('home.heroLine2')}
        </h1>
        <p className="text-ink-70 dark:text-gray-400 text-base mb-6 max-w-sm">
          {t('hero.subtitle')}
        </p>
        <div className="flex flex-wrap gap-3">
          <a
            href="#events"
            className="bg-coral text-[#4A1B0C] font-medium text-base px-6 py-3 rounded-lg hover:scale-[1.02] transition-transform"
          >
            {t('hero.browseCta')}
          </a>
          <Link
            to="/create-event"
            className="bg-violet/10 text-violet font-medium text-base px-6 py-3 rounded-lg"
          >
            {t('myEvents.newEvent')}
          </Link>
        </div>
      </div>

     {/* Right: fixed-size frame — every photo, whatever its real dimensions, is cropped to fill this exact box */}
      <div className="w-full sm:flex-1 sm:max-w-md shrink-0">
        <div className="h-[220px] sm:h-[300px] rounded-xl overflow-hidden relative">
          {current ? (
            <Link
              to={`/events/${current._id}`}
              key={current._id}
              className="relative block w-full h-full group animate-fade-slide"
            >
              <img
                src={current.bannerImage}
                alt={current.name}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-5">
                <span className="inline-block bg-white/15 backdrop-blur text-paper text-xs font-medium px-2.5 py-1 rounded-full mb-2">
                  {localizedCategoryName(current.category, i18n.language) || 'General'}
                </span>
                <p className="text-paper font-display text-xl mb-0.5">{current.name}</p>
                <p className="text-gray-200 text-sm">{current.venue}</p>
              </div>

              {eventsWithPhotos.length > 1 && (
                <div className="absolute top-4 right-4 flex gap-1.5">
                  {eventsWithPhotos.map((_, i) => (
                    <span
                      key={i}
                      className={`h-1.5 rounded-full transition-all ${
                        i === index ? 'w-5 bg-white' : 'w-1.5 bg-white/40'
                      }`}
                    />
                  ))}
                </div>
              )}
            </Link>
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-violet-300 to-coral/60 flex items-center justify-center">
              <span className="text-5xl">🎟️</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default HeroExplainer;