import { useTranslation } from 'react-i18next';
import { localizedCategoryName } from '../utils/localize';

const categoryPlaceholders = {
  Music: 'from-orange-300 to-red-300',
  default: 'from-violet-300 to-indigo-300',
};

function EventCard({ event }) {
  const { i18n } = useTranslation();
  const gradient = categoryPlaceholders[event.category?.name] || categoryPlaceholders.default;

  return (
    <div className="flex bg-white dark:bg-[#211F2D] rounded-xl overflow-hidden shadow-sm hover:scale-[1.02] hover:-rotate-1 transition-transform duration-150 cursor-pointer">
      {event.bannerImage ? (
        <img src={event.bannerImage} alt={event.name} className="w-20 h-auto object-cover shrink-0" />
      ) : (
        <div className={`w-20 shrink-0 bg-gradient-to-br ${gradient}`} />
      )}

      <div className="flex-1 p-4 min-w-0">
        <span className="inline-block bg-violet/10 text-violet text-xs font-medium px-2.5 py-1 rounded-full">
          {localizedCategoryName(event.category, i18n.language) || 'General'}
        </span>
        <p className="font-medium text-ink dark:text-paper text-base mt-2.5 truncate">{event.name}</p>
        <p className="text-ink-70 dark:text-gray-400 text-sm mt-1">{event.venue}</p>
        <p className="text-ink-70 dark:text-gray-400 text-sm">
          {new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          {' · '}
          {event.time}
        </p>
      </div>

      <div className="relative border-l-2 border-dashed border-gray-200 dark:border-gray-600">
        <div className="w-4 h-4 rounded-full bg-paper dark:bg-[#211F2D] absolute -top-2 -left-[9px]"></div>
        <div className="w-4 h-4 rounded-full bg-paper dark:bg-[#211F2D] absolute -bottom-2 -left-[9px]"></div>
      </div>

      <div className="w-[76px] bg-ink dark:bg-[#0D0C14] flex flex-col items-center justify-center gap-1.5">
        <span className="text-amber text-sm font-medium">{event.ticketPrice} ETB</span>
        {event.availableSeats > 0 && event.availableSeats <= 10 ? (
          <span className="flex items-center gap-1 text-xs font-mono text-red-400">
            <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse-dot"></span>
            {event.availableSeats} left
          </span>
        ) : (
          <span className="text-gray-400 text-xs font-mono">{event.availableSeats} left</span>
        )}
      </div>
    </div>
  );
}

export default EventCard;