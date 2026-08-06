import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { localizedCategoryName } from '../utils/localize';

function HeroExplainer({ featuredEvent }) {
  const { t, i18n } = useTranslation();

  return (
    <div className="flex flex-col sm:flex-row items-stretch gap-6 mb-8">
      {/* Left: headline, subtext, CTAs */}
      <div className="flex-1 flex flex-col justify-center py-4">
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

      {/* Right: showcased event photo */}
      <div className="flex-1 min-h-[220px] sm:min-h-0">
        {featuredEvent ? (
          <Link
            to={`/events/${featuredEvent._id}`}
            className="relative block w-full h-full min-h-[220px] rounded-xl overflow-hidden group"
          >
            {featuredEvent.bannerImage ? (
              <img
                src={featuredEvent.bannerImage}
                alt={featuredEvent.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-violet-400 to-coral flex items-center justify-center">
                <span className="text-5xl">🎟️</span>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-5">
              <span className="inline-block bg-white/15 backdrop-blur text-paper text-xs font-medium px-2.5 py-1 rounded-full mb-2">
                {localizedCategoryName(featuredEvent.category, i18n.language) || 'General'}
              </span>
              <p className="text-paper font-display text-xl mb-0.5">{featuredEvent.name}</p>
              <p className="text-gray-200 text-sm">{featuredEvent.venue}</p>
            </div>
          </Link>
        ) : (
          <div className="w-full h-full min-h-[220px] rounded-xl bg-gradient-to-br from-violet-300 to-coral/60 flex items-center justify-center">
            <span className="text-5xl">🎟️</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default HeroExplainer;