import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import EventCard from '../components/EventCard';
import FloatingAISearch from '../components/FloatingAISearch';
import { getEvents } from '../api/events';
import { smartSearch } from '../api/search';
import { useSearchParams } from 'react-router-dom';
import EventFilters from '../components/EventFilters';
import HeroExplainer from '../components/HeroExplainer';

function Home() {
  const { t } = useTranslation();
  const [allEvents, setAllEvents] = useState([]);
  const [displayedEvents, setDisplayedEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchParams] = useSearchParams();
  const shouldOpenSearch = searchParams.get('search') === '1';

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const data = await getEvents();
        setAllEvents(data);
        setDisplayedEvents(data);
      } catch (err) {
        setError(t('home.loadError'));
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, [t]);

  const handleSmartSearch = async (query) => {
    if (query === null) {
      setDisplayedEvents(allEvents);
      return { events: allEvents, interpretedFilters: null };
    }
    const result = await smartSearch(query);
    setDisplayedEvents(result.events);
    return result;
  };

  const handleManualFilter = async (filters) => {
    try {
      const data = await getEvents(filters);
      setDisplayedEvents(data);
    } catch (err) {
      setError(t('home.loadError'));
    }
  };

  return (
    <div className="min-h-screen bg-paper dark:bg-ink px-4 sm:px-6 py-6 sm:py-10">
<HeroExplainer featuredEvent={allEvents.find((e) => e.bannerImage) || allEvents[0]} />
  <div id="events" className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
    
  </div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl text-ink dark:text-paper mb-1">{t('home.heroLine1')}</h1>
          <h1 className="font-display text-2xl sm:text-3xl text-ink dark:text-paper">{t('home.heroLine2')}</h1>
        </div>
        <EventFilters onFilter={handleManualFilter} />
      </div>

      <FloatingAISearch key={searchParams.toString()} onResults={handleSmartSearch} defaultOpen={shouldOpenSearch} />

      {loading && <p className="text-ink-70 dark:text-gray-400 text-base">{t('home.loadingEvents')}</p>}
      {error && <p className="text-red-500 text-base">{error}</p>}

      {!loading && displayedEvents.length === 0 && (
        <p className="text-ink-70 dark:text-gray-400 text-base">{t('home.noMatches')}</p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {displayedEvents.map((event, index) => (
          <Link
            to={`/events/${event._id}`}
            key={event._id}
            className="animate-card-in"
            style={{ animationDelay: `${index * 60}ms` }}
          >
            <EventCard event={event} />
          </Link>
        ))}
      </div>
    </div>
  );
}

export default Home;