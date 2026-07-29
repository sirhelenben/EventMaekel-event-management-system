import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function CreateEventBanner() {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <div className="bg-violet/10 px-4 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
      <span className="text-violet text-sm font-medium">
        Have an event to host? Anyone can list one — free to publish.
      </span>
      <Link
        to="/create-event"
        className="bg-violet text-white text-sm font-medium px-4 py-2 rounded-lg w-fit"
      >
        + Create event
      </Link>
    </div>
  );
}

export default CreateEventBanner;