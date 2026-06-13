import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  ScanLine, 
  Users, 
  CalendarDays, 
  BookOpen, 
  Settings, 
  LogOut,
  GraduationCap,
  Briefcase,
  X
} from 'lucide-react';
import ThemeToggle from './ThemeToggle';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
    onClose();
  };

  const navItems = [
    {
      name: 'Dashboard',
      path: '/dashboard',
      icon: LayoutDashboard,
      roles: ['super_admin']
    },
    {
      name: 'QR Attendance Scanner',
      path: '/scanner',
      icon: ScanLine,
      roles: ['super_admin']
    },
    {
      name: 'Students Directory',
      path: '/students',
      icon: Users,
      roles: ['super_admin']
    },
    {
      name: 'Faculty Directory',
      path: '/faculty',
      icon: GraduationCap,
      roles: ['super_admin']
    },
    {
      name: 'Staff Directory',
      path: '/staff',
      icon: Briefcase,
      roles: ['super_admin']
    },
    {
      name: 'Attendance Records',
      path: '/attendance',
      icon: CalendarDays,
      roles: ['super_admin']
    },
    {
      name: 'Batch & Class',
      path: '/batches',
      icon: BookOpen,
      roles: ['super_admin']
    },
    {
      name: 'Settings & Logs',
      path: '/settings',
      icon: Settings,
      roles: ['super_admin']
    }
  ];

  const filteredNavItems = navItems.filter(item => 
    user && item.roles.includes(user.role)
  );

  return (
    <aside className={`w-72 bg-white border-r border-slate-200 flex flex-col h-screen fixed left-0 top-0 transition-transform duration-300 ease-in-out dark:bg-slate-900 dark:border-slate-800 z-30 no-print lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
      {/* Brand/Logo header */}
      <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between lg:justify-center">
        <img src="/TE-logo.webp" alt="Team Excellent Logo" className="h-12 object-contain" />
        <button 
          onClick={onClose} 
          className="lg:hidden p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/50 rounded-xl transition-all"
          aria-label="Close sidebar"
        >
          <X size={20} />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-3 space-y-1 overflow-y-auto">
        {filteredNavItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            onClick={onClose}
            className={({ isActive }) => 
              `flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-150 ${
                isActive 
                  ? 'bg-brand-600 text-white shadow-md shadow-brand-500/10' 
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-white'
              }`
            }
          >
            <item.icon size={18} />
            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>

      {/* User profile & actions */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-brand-400 text-white font-extrabold flex items-center justify-center text-sm shadow">
              {user?.name.charAt(0).toUpperCase()}
            </div>
            <div className="truncate w-32">
              <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">{user?.name}</h4>
              <p className="text-xs text-slate-400 capitalize">{user?.role.replace('_', ' ')}</p>
            </div>
          </div>
          <ThemeToggle />
        </div>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 justify-center px-4 py-2.5 rounded-xl text-sm font-semibold text-rose-600 hover:bg-rose-50 active:scale-[0.98] transition-all duration-150 dark:text-rose-400 dark:hover:bg-rose-950/30"
        >
          <LogOut size={16} />
          <span>Logout Session</span>
        </button>

        <div className="text-center text-[10px] text-slate-400 dark:text-slate-550 pt-1 font-mono">
          Developed by <a href="https://www.webfloratechnologies.com/" target="_blank" rel="noopener noreferrer" className="text-brand-600 dark:text-brand-400 hover:underline font-semibold">Webflora Technologies</a>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
