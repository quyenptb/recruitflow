import { Link } from 'react-router-dom';
import { Button, Panel } from '../components';

export function NotFoundPage() {
  return <main className="rf-centered-page"><Panel><h1>Page not found</h1><p>The route you requested does not exist.</p><Link to="/dashboard"><Button appearance="primary">Back to dashboard</Button></Link></Panel></main>;
}
