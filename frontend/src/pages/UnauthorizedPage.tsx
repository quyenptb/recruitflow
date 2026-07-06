import { Link } from 'react-router-dom';
import { Button, Panel } from '../components';

export function UnauthorizedPage() {
  return <main className="rf-centered-page"><Panel><h1>Unauthorized</h1><p>You do not have access to this module.</p><Link to="/dashboard"><Button appearance="primary">Back to dashboard</Button></Link></Panel></main>;
}
