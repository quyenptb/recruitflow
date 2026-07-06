import type { ReactNode } from 'react';
import { Briefcase, CalendarDays, Gauge, GitBranch, Sparkles, Users } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../features/auth/useAuth';
import type { UserRole } from '../types/auth';

const links: { to: string; label: string; icon: ReactNode; roles: UserRole[] }[] = [
  { to: '/dashboard', label: 'Dashboard', icon: <Gauge size={17} />, roles: ['Admin', 'Recruiter', 'Interviewer'] },
  { to: '/candidates', label: 'Candidates', icon: <Users size={17} />, roles: ['Admin', 'Recruiter'] },
  { to: '/jobs', label: 'Jobs', icon: <Briefcase size={17} />, roles: ['Admin', 'Recruiter', 'Interviewer'] },
  { to: '/applications', label: 'Applications', icon: <GitBranch size={17} />, roles: ['Admin', 'Recruiter'] },
  { to: '/interviews', label: 'Interviews', icon: <CalendarDays size={17} />, roles: ['Admin', 'Recruiter', 'Interviewer'] },
  { to: '/skill-match', label: 'Skill Match', icon: <Sparkles size={17} />, roles: ['Admin', 'Recruiter', 'Interviewer'] }
];

export function Sidebar() {
  const { user } = useAuth();
  return (
    <aside className="rf-sidebar">
      <div className="rf-sidebar-section-title">Operations</div>
      <nav className="rf-sidebar-nav">
        {links.filter((link) => user && link.roles.includes(user.role)).map((link) => (
          <NavLink key={link.to} to={link.to} className={({ isActive }) => `rf-sidebar-item ${isActive ? 'active' : ''}`}>
            {link.icon}<span>{link.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
