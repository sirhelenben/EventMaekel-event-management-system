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

  // A little decorative "barcode" — just bars of varying width, purely visual,
  // reinforcing the real-ticket feel along the stub's outer edge.
  const barcodeBars = [3, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2];

  return (
    <div className="w-full bg-ink dark:bg-[#0D0C14] rounded-xl mb-6 overflow-hidden relative">
      <div className="flex flex-col sm:flex-row">
        {/* Main ticket body */}
        <div className="flex-1 p-6 relative">
          <span className="absolute top-4 right-4 text-gray-500 text-[10px] font-mono tracking-widest hidden sm:block">
            EVT · ADMIT ONE
          </span>

          <div key={slide} className="animate-fade-slide max-w-xs">
            <p className="text-3xl mb-2">{slides[slide].icon}</p>
            <p className="text-paper font-display text-lg mb-1.5">{slides[slide].title}</p>
            <p className="text-gray-400 text-sm leading-relaxed">{slides[slide].body}</p>
          </div>

          <div className="flex gap-1.5 mt-4">
            {slides.map((_, i) => (
              <span
                key={i}
                className={`h-1.5 rounded-full transition-all ${
                  i === slide ? 'w-5 bg-coral' : 'w-1.5 bg-white/20'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Perforation divider — the "tear line" between ticket body and stub */}
        <div className="relative hidden sm:block w-0 border-l-2 border-dashed border-white/20 my-4">
          <div className="w-5 h-5 rounded-full bg-paper dark:bg-ink absolute -top-2.5 -left-[11px]"></div>
          <div className="w-5 h-5 rounded-full bg-paper dark:bg-ink absolute -bottom-2.5 -left-[11px]"></div>
        </div>
        <div className="border-t-2 border-dashed border-white/20 sm:hidden mx-6"></div>

        {/* Torn-off stub — holds the CTA, tilted slightly like a real detached ticket stub */}
        <div className="flex flex-col items-center justify-center gap-3 p-6 sm:w-52 shrink-0">
          <div className="flex gap-[3px] items-end h-6">
            {barcodeBars.map((w, i) => (
              <span key={i} className="bg-white/25" style={{ width: `${w}px`, height: '100%' }} />
            ))}
          </div>
          <Link
            to="/create-event"
            className="w-full text-center bg-coral text-[#4A1B0C] font-medium text-base py-3 rounded-lg hover:scale-[1.02] transition-transform"
          >
            {t('myEvents.newEvent')}
          </Link>
          <span className="text-gray-500 text-[10px] font-mono">NO. {new Date().getFullYear()}-EVT</span>
        </div>
      </div>

      {/* Footer stats strip — perforated off from the ticket body too */}
      {stats && (
        <div className="flex divide-x divide-white/10 border-t-2 border-dashed border-white/10">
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