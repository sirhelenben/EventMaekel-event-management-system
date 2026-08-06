import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getPublicStats } from '../api/stats';

function HeroExplainer() {
  const { t } = useTranslation();
  const [slide, setSlide] = useState(0);
  const [stats, setStats] = useState(null);

  const slides = [
    { icon: '🎟️', title: t('hero.slide1Title'), body: t('hero.slide1Body') },
    { icon: '📣', title: t('hero.slide2Title'), body: t('hero.slide2Body') },
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setSlide((s) => (s + 1) % slides.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [slides.length]);

  useEffect(() => {
    getPublicStats().then(setStats).catch(() => {});
  }, []);

  return (
    <div className="w-full bg-ink dark:bg-[#0D0C14] rounded-xl mb-6 overflow-hidden">
      <div className="flex flex-col sm:flex-row">
        {/* Left: text + CTA */}
        <div className="flex-1 p-6">
          <div key={slide} className="animate-fade-slide">
            <p className="text-3xl mb-2">{slides[slide].icon}</p>
            <p className="text-paper font-display text-lg mb-1.5">{slides[slide].title}</p>
            <p className="text-gray-400 text-sm leading-relaxed max-w-xs">{slides[slide].body}</p>
          </div>

          <div className="flex gap-1.5 mt-4 mb-5">
            {slides.map((_, i) => (
              <span
                key={i}
                className={`h-1.5 rounded-full transition-all ${
                  i === slide ? 'w-5 bg-coral' : 'w-1.5 bg-white/20'
                }`}
              />
            ))}
          </div>

          <Link
            to="/create-event"
            className="inline-block bg-coral text-[#4A1B0C] font-medium text-base px-6 py-3 rounded-lg"
          >
            {t('myEvents.newEvent')}
          </Link>
        </div>

        {/* Right: illustration */}
        <div className="relative flex-1 min-h-[160px] hidden sm:block overflow-hidden">
          <svg viewBox="0 0 300 200" className="w-full h-full">
            <circle cx="60" cy="50" r="26" fill="#FF5A4E" opacity="0.9" className="animate-float" />
            <circle cx="150" cy="110" r="18" fill="#E8B84B" opacity="0.85" />
            <circle cx="230" cy="60" r="34" fill="#6C4FD1" opacity="0.8" />
            <rect x="90" y="130" width="56" height="34" rx="6" fill="#FF9E93" opacity="0.9"
              transform="rotate(-8 118 147)" />
            <circle cx="250" cy="150" r="14" fill="#FAC775" opacity="0.9" />
            <circle cx="30" cy="140" r="10" fill="#AFA9EC" opacity="0.85" />
          </svg>
        </div>
      </div>

      {/* Bottom: live stats strip */}
      {stats && (
        <div className="flex divide-x divide-white/10 border-t border-white/10">
          <div className="flex-1 px-6 py-3 text-center">
            <p className="text-paper font-display text-xl">{stats.totalEvents}+</p>
            <p className="text-gray-400 text-xs">{t('hero.eventsLive')}</p>
          </div>
          <div className="flex-1 px-6 py-3 text-center">
            <p className="text-paper font-display text-xl">{stats.totalCategories}</p>
            <p className="text-gray-400 text-xs">{t('hero.categories')}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default HeroExplainer;