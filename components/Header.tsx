import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Calendar, LogOut, LayoutGrid, Sliders, Sparkles, User } from 'lucide-react';

const Header: React.FC = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="bg-gradient-to-r from-teal-950 via-teal-900 to-teal-950 text-white sticky top-0 z-50 shadow-md transition-all border-b border-teal-950">
      <div className="container mx-auto px-6 py-3.5 flex justify-between items-center">
        {/* Brand Logo Group */}
        <Link to="/scheduler" className="flex items-center space-x-3 group">
          <div className="bg-white/10 p-2 rounded-xl border border-white/15 group-hover:bg-white/20 transition-all duration-300">
            <Calendar className="h-5 w-5 text-teal-200" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-white flex items-center">
              EduSched <span className="text-teal-300 font-semibold ml-1">AI</span>
            </h1>
            <p className="text-[10px] text-teal-200/70 font-mono tracking-wider uppercase">Institutional Scheduler</p>
          </div>
        </Link>

        {/* Dynamic Navigation Tabs */}
        <nav className="hidden md:flex items-center bg-teal-950/40 p-1 rounded-xl border border-teal-800/40">
          <Link 
            to="/scheduler" 
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all duration-300 ${
              isActive('/scheduler') 
                ? 'bg-white text-teal-900 shadow-sm' 
                : 'text-teal-100 hover:text-white hover:bg-white/10'
            }`}
          >
            <Sliders className="h-3.5 w-3.5" />
            <span>Data Input & Setup</span>
          </Link>
          <Link 
            to="/timetable" 
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all duration-300 ${
              isActive('/timetable') 
                ? 'bg-white text-teal-900 shadow-sm' 
                : 'text-teal-100 hover:text-white hover:bg-white/10'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>Timetable Dashboard</span>
          </Link>
        </nav>

        {/* Action Controls & Avatar */}
        <div className="flex items-center space-x-4">
          {/* Admin Avatar badge */}
          <div className="hidden sm:flex items-center space-x-2 border-r border-teal-700/60 pr-4">
            <div className="h-8 w-8 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-teal-100">
              <User className="h-4 w-4" />
            </div>
            <div className="text-left leading-none">
              <p className="text-xs font-semibold text-white">Admin Account</p>
              <p className="text-[10px] font-mono text-teal-200/70">University Portal</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 bg-white/10 border border-white/15 hover:bg-rose-600/20 hover:border-rose-500/30 hover:text-rose-100 text-teal-50 font-semibold py-2 px-4 rounded-xl text-xs transition duration-200"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden xs:inline">Sign Out</span>
          </button>
        </div>
      </div>
      
      {/* Mobile navigation row (only on small screens) */}
      <div className="md:hidden flex border-t border-teal-800/40 bg-teal-950/60 p-1">
        <Link 
          to="/scheduler" 
          className={`flex-1 flex justify-center items-center gap-1.5 py-2.5 text-xs font-bold transition-all ${
            isActive('/scheduler') ? 'text-teal-200' : 'text-teal-400'
          }`}
        >
          <Sliders className="h-3.5 w-3.5" />
          <span>Setup</span>
        </Link>
        <div className="w-px bg-teal-800/40 my-1"></div>
        <Link 
          to="/timetable" 
          className={`flex-1 flex justify-center items-center gap-1.5 py-2.5 text-xs font-bold transition-all ${
            isActive('/timetable') ? 'text-teal-200' : 'text-teal-400'
          }`}
        >
          <LayoutGrid className="h-3.5 w-3.5" />
          <span>Timetable Grid</span>
        </Link>
      </div>
    </header>
  );
};

export default Header;
