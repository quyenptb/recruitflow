import { Layers, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { useAuth } from '../features/auth/useAuth';

export function Topbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <header className="rf-topbar">
      <div className="rf-brand"><Layers size={21} /><span>RecruitFlow</span></div>
      <div className="rf-topbar-right">
        <div className="rf-user-chip"><strong>{user?.fullName}</strong><span>{user?.role}</span></div>
        <Button appearance="subtle" onClick={handleLogout} title="Logout"><LogOut size={16} /> Logout</Button>
      </div>
    </header>
  );
}
