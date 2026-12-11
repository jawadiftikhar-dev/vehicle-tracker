import { Link } from 'react-router-dom';
import { usePageMeta } from '../hooks/usePageMeta.js';
import Icon from '../components/ui/Icon.jsx';

export default function NotFound() {
  usePageMeta({
    title: 'Page not found',
    description: 'The requested Fleet Tracker page does not exist.',
    path: '/404',
    noindex: true,
  });

  return (
    <div className="container not-found">
      <div>
        <p className="not-found__code" aria-hidden="true">
          404
        </p>
        <h1>Signal lost.</h1>
        <p>
          This route is not on the map. It may have moved, or it may never have existed.
          The fleet is still live if you want to head back.
        </p>
        <div className="not-found__actions">
          <Link to="/" className="btn btn--signal">
            Back to home
            <Icon name="arrow" />
          </Link>
          <Link to="/dashboard" className="btn btn--ghost">
            Open the console
          </Link>
        </div>
      </div>
    </div>
  );
}
