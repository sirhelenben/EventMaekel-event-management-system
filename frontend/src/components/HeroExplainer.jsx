import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

function HeroExplainer() {
  const { t } = useTranslation();
  const [slide, setSlide] = useState(0);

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

  return (
    <div className="w-full sm:w-80 bg-ink dark:bg-[#0D0C14] rounded-xl p-6 mb-6 relative overflow-hidden">
      {/* Ticket-stub notch, echoing the same motif used on event cards */}
      <div className="absolute top-1/2 -translate-y-1/2 -left-2 w-4 h-4 rounded-full bg-paper dark:bg-ink"></div>

      <div key={slide} className="animate-fade-slide">
        <p className="text-3xl mb-2">{slides[slide].icon}</p>
        <p className="text-paper font-display text-lg mb-1.5">{slides[slide].title}</p>
        <p className="text-gray-400 text-sm leading-relaxed">{slides[slide].body}</p>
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
        className="block text-center bg-coral text-[#4A1B0C] font-medium text-base py-3 rounded-lg"
      >
        {t('myEvents.newEvent')}
      </Link>
    </div>
  );
}

export default HeroExplainer;