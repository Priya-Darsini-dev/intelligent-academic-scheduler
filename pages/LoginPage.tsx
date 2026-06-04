import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Calendar, Lock, Mail, Sparkles, BookOpen, Clock, Users, ArrowRight, ShieldCheck } from 'lucide-react';

const LoginPage: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('admin@university.edu');
  const [password, setPassword] = useState('password123');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login(email);
    navigate('/scheduler');
  };

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans text-on-surface">
      {/* Left Column - Feature Show */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-teal-950 via-slate-900 to-teal-900 text-white p-12 flex-col justify-between relative overflow-hidden">
        {/* Glow Effects */}
        <div className="absolute top-0 left-0 w-96 h-96 bg-teal-500 rounded-full filter blur-[100px] opacity-20 -translate-x-12 -translate-y-12"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-sky-500 rounded-full filter blur-[100px] opacity-15 translate-x-12 translate-y-12"></div>

        {/* Brand Header */}
        <div className="flex items-center space-x-3 relative z-10">
          <div className="bg-teal-500/20 p-2.5 rounded-xl border border-teal-400/30">
            <Calendar className="h-6 w-6 text-teal-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-slate-200 bg-clip-text text-transparent">
              EduSched <span className="text-teal-400 font-light">AI</span>
            </h1>
          </div>
        </div>

        {/* Feature Highlights */}
        <div className="my-auto space-y-8 relative z-10 max-w-md">
          <div className="space-y-3">
            <h2 className="text-4xl font-extrabold tracking-tight leading-tight">
              Optimize academic grids in seconds.
            </h2>
            <p className="text-slate-300 text-sm leading-relaxed">
              Generate error-free, student-centric academic timetables designed specifically to align with advanced credit systems.
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex gap-4">
              <div className="bg-white/5 p-2 rounded-lg border border-white/10 h-10 w-10 shrink-0 flex items-center justify-center">
                <BookOpen className="h-5 w-5 text-teal-400" />
              </div>
              <div>
                <h4 className="font-semibold text-slate-100 text-sm">Syllabus Customization</h4>
                <p className="text-xs text-slate-400 leading-normal mt-0.5">Major electives, minor streams, specialized labs, and advanced courses arranged completely conflict-free.</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="bg-white/5 p-2 rounded-lg border border-white/10 h-10 w-10 shrink-0 flex items-center justify-center">
                <Users className="h-5 w-5 text-teal-400" />
              </div>
              <div>
                <h4 className="font-semibold text-slate-100 text-sm">Balanced Faculty Loads</h4>
                <p className="text-xs text-slate-400 leading-normal mt-0.5">Enforces maximum workload caps, preferred teaching days, and background expertise filters.</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="bg-white/5 p-2 rounded-lg border border-white/10 h-10 w-10 shrink-0 flex items-center justify-center">
                <Clock className="h-5 w-5 text-teal-400" />
              </div>
              <div>
                <h4 className="font-semibold text-slate-100 text-sm">Dynamic Workload Analytics</h4>
                <p className="text-xs text-slate-400 leading-normal mt-0.5 font-sans">Track real-time classrooms, lab hours allocation, and download publication-ready grids with one click.</p>
              </div>
            </div>
          </div>
        </div>


      </div>

      {/* Right Column - Login Panel */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center px-4 sm:px-8 md:px-16 lg:px-24 py-12 bg-slate-50 relative overflow-hidden">
        {/* Soft decorative background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] bg-teal-500/5 rounded-full blur-[80px] pointer-events-none"></div>

        <div className="max-w-md w-full mx-auto relative z-10 space-y-6">
          {/* Mobile Header (Only visible on mobile) */}
          <div className="flex items-center space-x-3 lg:hidden mb-2">
            <div className="bg-teal-500/10 p-2 rounded-xl border border-teal-500/20">
              <Calendar className="h-6 w-6 text-teal-600" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">EduSched AI</h1>
              <p className="text-[9px] text-slate-500 uppercase tracking-widest font-mono">Higher Education Solutions</p>
            </div>
          </div>

          {/* Elegant Sign-In Card Container */}
          <div className="bg-white border border-slate-200/80 rounded-3xl p-8 sm:p-10 shadow-xl space-y-7 transition-all duration-300">
            {/* Heading Group */}
            <div className="space-y-2 text-center sm:text-left">
              <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {isLogin ? 'Sign In to Portal' : 'Create Admin Account'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">
                {isLogin 
                  ? 'Welcome back! Enter your administrative credentials' 
                  : 'Register a new institutional profile to manage automatic grids'}
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 block">Institutional Email ID</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@university.edu" 
                    required 
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10 transition-all font-sans text-sm text-slate-900" 
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-semibold text-slate-700 block">Password</label>
                  {isLogin && (
                    <button type="button" className="text-xs font-medium text-teal-600 hover:underline" onClick={() => alert('Demo environment uses any login request.')}>
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                  <input 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••" 
                    required 
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10 transition-all font-sans text-sm text-slate-900" 
                  />
                </div>
              </div>

              {!isLogin && (
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 block">Confirm Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                    <input 
                      type="password" 
                      placeholder="••••••••••••" 
                      required 
                      className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10 transition-all font-sans text-sm text-slate-900" 
                    />
                  </div>
                </div>
              )}

              {isLogin && (
                <div className="flex items-center space-x-2 py-1">
                  <input 
                    type="checkbox" 
                    id="remember" 
                    defaultChecked 
                    className="h-4 w-4 text-teal-600 rounded border-slate-300 focus:ring-teal-600/20 accent-teal-600" 
                  />
                  <label htmlFor="remember" className="text-xs font-semibold text-slate-600 select-none cursor-pointer">
                    Keep me connected securely
                  </label>
                </div>
              )}

              <button 
                type="submit" 
                className="w-full flex items-center justify-center gap-2 bg-teal-600 hover:bg-teal-700 text-white font-semibold py-3 px-4 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 text-sm mt-3 transform hover:-translate-y-0.5 active:translate-y-0"
              >
                <span>{isLogin ? 'Sign In' : 'Create Administrative Space'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {/* Toggle Block inside the card for neat containment */}
            <div className="border-t border-slate-100 pt-5 text-center">
              <button 
                onClick={() => setIsLogin(!isLogin)} 
                className="text-xs font-semibold text-slate-500 hover:text-teal-600 transition-colors inline-flex items-center gap-1"
              >
                {isLogin ? "Need a workspace account? " : "Already registered? "}
                <span className="text-teal-600 font-bold hover:underline">
                  {isLogin ? 'Create one now' : 'Sign in here'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
