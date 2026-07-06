import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

export function AppShell() {
  return (
    <div className="rf-app-shell">
      <Topbar />
      <div className="rf-app-body">
        <Sidebar />
        <main className="rf-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
export const AppLayout = AppShell;
