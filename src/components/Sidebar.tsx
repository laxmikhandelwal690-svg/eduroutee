import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  BookOpen,
  BarChart3,
  Award,
  Settings,
  Users,
  FolderOpen,
  Plus,
  X,
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { user } = useAuth();
  const location = useLocation();

  const isActive = (href: string) => location.pathname === href || location.pathname.startsWith(href + '/');

  const studentLinks = [
    { href: '/dashboard', icon: LayoutDashboard, label: 'Overview' },
    { href: '/dashboard/courses', icon: BookOpen, label: 'My Courses' },
    { href: '/dashboard/progress', icon: BarChart3, label: 'Progress' },
    { href: '/dashboard/certificates', icon: Award, label: 'Certificates' },
  ];

  const teacherLinks = [
    { href: '/teacher', icon: LayoutDashboard, label: 'Overview' },
    { href: '/teacher/courses', icon: FolderOpen, label: 'My Courses' },
    { href: '/teacher/courses/new', icon: Plus, label: 'Create Course' },
    { href: '/teacher/students', icon: Users, label: 'Students' },
  ];

  const adminLinks = [
    { href: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
    { href: '/admin/users', icon: Users, label: 'Users' },
    { href: '/admin/courses', icon: BookOpen, label: 'Courses' },
  ];

  const getLinks = () => {
    if (!user) return [];
    switch (user.role) {
      case 'teacher':
        return teacherLinks;
      case 'admin':
        return adminLinks;
      default:
        return studentLinks;
    }
  };

  const links = getLinks();

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <motion.aside
        initial={{ x: -300 }}
        animate={{ x: isOpen ? 0 : -300 }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="fixed top-0 left-0 bottom-0 w-72 z-50 lg:translate-x-0 lg:static lg:inset-0"
      >
        <div className="h-full bg-slate-900/95 backdrop-blur-xl border-r border-slate-800 flex flex-col">
          {/* Header */}
          <div className="p-6 border-b border-slate-800">
            <div className="flex items-center justify-between">
              <Link to="/" className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-emerald-500 flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-white" />
                </div>
                <span className="text-lg font-bold text-white">EDUROUTE</span>
              </Link>
              <button
                onClick={onClose}
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 lg:hidden"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {links.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                onClick={onClose}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  isActive(link.href)
                    ? 'bg-gradient-to-r from-indigo-500/20 to-emerald-500/20 text-white border border-indigo-500/30'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <link.icon className={`w-5 h-5 ${isActive(link.href) ? 'text-indigo-400' : ''}`} />
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-slate-800">
            <Link
              to="/settings"
              onClick={onClose}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
            >
              <Settings className="w-5 h-5" />
              Settings
            </Link>
            <div className="mt-3 px-4 py-3 rounded-xl bg-slate-800/50">
              <p className="text-xs text-slate-500">Logged in as</p>
              <p className="text-sm font-medium text-white truncate">{user?.name}</p>
              <span className={`inline-block mt-1 text-xs px-2 py-0.5 rounded-full ${
                user?.role === 'admin' ? 'bg-red-500/20 text-red-400' :
                user?.role === 'teacher' ? 'bg-amber-500/20 text-amber-400' :
                'bg-emerald-500/20 text-emerald-400'
              }`}>
                {user?.role?.charAt(0).toUpperCase()}{user?.role?.slice(1)}
              </span>
            </div>
          </div>
        </div>
      </motion.aside>
    </>
  );
}
