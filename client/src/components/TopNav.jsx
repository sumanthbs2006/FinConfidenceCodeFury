import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AddHoldingModal } from './AddHoldingModal';
import { BrokerConnectModal } from './BrokerConnectModal';
import {
  TrendingUp,
  LogOut,
  User as UserIcon,
  Shield,
  Menu,
  X,
  ChevronDown,
  Sparkles,
  Settings as SettingsIcon,
  RotateCcw,
  Target,
  LayoutDashboard,
  CreditCard,
  PlusCircle,
  Link2,
} from 'lucide-react';

export const TopNav = ({ onRefreshData }) => {
  const { user, mongoUser, signOutUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [isAddHoldingOpen, setIsAddHoldingOpen] = useState(false);
  const [isBrokerModalOpen, setIsBrokerModalOpen] = useState(false);

  const handleSignOut = async () => {
    await signOutUser();
    navigate('/');
  };

  const getRiskBadgeColor = (profile) => {
    switch (profile) {
      case 'Conservative':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/30 hover:bg-blue-500/20';
      case 'Balanced':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20';
      case 'Aggressive':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30 hover:bg-amber-500/20';
      default:
        return 'bg-slate-700/40 text-slate-400 border-slate-600/40 hover:bg-slate-700/60';
    }
  };

  const navLinks = [
    { label: 'Wealth Office', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Goals & SIPs', path: '/goals', icon: Target },
    {
      label: 'Add Holding',
      action: () => setIsAddHoldingOpen(true),
      icon: PlusCircle,
      isAction: true,
      highlight: 'emerald',
    },
    {
      label: 'Link Demat Apps',
      action: () => setIsBrokerModalOpen(true),
      icon: Link2,
      isAction: true,
      highlight: 'amber',
    },
    { label: 'Spend Analysis', path: '/spend', icon: CreditCard },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-slate-800/80 bg-[#0B0F19]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Brand Logo & Main Nav */}
            <div className="flex items-center gap-6 lg:gap-8">
              <div
                onClick={() => navigate('/dashboard')}
                className="flex items-center gap-3 cursor-pointer group"
              >
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 p-[1px] shadow-lg shadow-emerald-500/20 group-hover:shadow-emerald-500/40 transition-all">
                  <div className="w-full h-full bg-[#0B0F19] rounded-[11px] flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-emerald-400 group-hover:scale-110 transition-transform" />
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-lg font-bold tracking-tight text-white font-sans">
                      Fin<span className="text-emerald-400">Confidence</span>
                    </span>
                    <span className="hidden sm:inline-flex px-1.5 py-0.5 text-[10px] font-semibold tracking-wide uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded">
                      Wealth Office
                    </span>
                  </div>
                  <p className="hidden sm:block text-[11px] text-slate-400 -mt-1">
                    Intelligent Portfolio Analytics
                  </p>
                </div>
              </div>

              {/* Desktop Navigation Links */}
              {user && (
                <nav className="hidden md:flex items-center gap-1.5">
                  {navLinks.map((link, idx) => {
                    const Icon = link.icon;
                    if (link.isAction) {
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={link.action}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all active:scale-[0.98] ${
                            link.highlight === 'amber'
                              ? 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/40 shadow-sm shadow-amber-500/10'
                              : 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/40 shadow-sm shadow-emerald-500/10'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{link.label}</span>
                        </button>
                      );
                    }

                    const isActive = location.pathname === link.path;
                    return (
                      <button
                        key={link.path}
                        onClick={() => navigate(link.path)}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                          isActive
                            ? 'bg-slate-800 text-white border border-slate-700 shadow-sm'
                            : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{link.label}</span>
                      </button>
                    );
                  })}
                </nav>
              )}
            </div>

            {/* User Section & Actions */}
            {user && (
              <div className="flex items-center gap-3">
                {/* Risk Profile Pill */}
                <button
                  onClick={() => navigate('/risk-result')}
                  className={`hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${getRiskBadgeColor(
                    mongoUser?.riskProfile
                  )}`}
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>
                    {mongoUser?.riskProfile
                      ? `${mongoUser.riskProfile} Risk`
                      : 'Profile Pending'}
                  </span>
                </button>

                {/* User Profile Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center gap-2.5 p-1.5 sm:px-3 sm:py-1.5 rounded-xl border border-slate-800 hover:border-slate-700 bg-slate-900/60 hover:bg-slate-800/60 transition-all text-left"
                  >
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt={user.displayName || 'User'}
                        className="w-7 h-7 rounded-lg object-cover ring-1 ring-slate-700"
                      />
                    ) : (
                      <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center ring-1 ring-emerald-500/30">
                        <UserIcon className="w-4 h-4" />
                      </div>
                    )}

                    <div className="hidden sm:block text-left">
                      <p className="text-xs font-semibold text-slate-200 truncate max-w-[120px]">
                        {user.displayName || user.email?.split('@')[0]}
                      </p>
                      <p className="text-[10px] text-slate-400 truncate max-w-[120px]">
                        {user.email}
                      </p>
                    </div>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
                  </button>

                  {/* Dropdown Menu */}
                  {userDropdownOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-20"
                        onClick={() => setUserDropdownOpen(false)}
                      />
                      <div className="absolute right-0 mt-2 w-56 rounded-xl bg-slate-900 border border-slate-800 shadow-2xl p-1.5 z-30 animate-in fade-in zoom-in-95 duration-100">
                        <div className="px-3 py-2 border-b border-slate-800">
                          <p className="text-xs font-medium text-slate-200 truncate">
                            {user.displayName || 'Google User'}
                          </p>
                          <p className="text-[11px] text-slate-400 truncate">
                            {user.email}
                          </p>
                          <div className="mt-2 inline-flex md:hidden items-center gap-1 px-2 py-0.5 rounded text-[10px] border border-slate-700 text-slate-300">
                            <Shield className="w-3 hand-3 text-emerald-400" />
                            <span>{mongoUser?.riskProfile ? `${mongoUser.riskProfile} Risk` : 'Profile Pending'}</span>
                          </div>
                        </div>

                        <div className="py-1">
                          <button
                            onClick={() => {
                              setUserDropdownOpen(false);
                              navigate('/dashboard');
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                          >
                            <LayoutDashboard className="w-4 h-4 text-slate-400" />
                            <span>Wealth Office</span>
                          </button>

                          <button
                            onClick={() => {
                              setUserDropdownOpen(false);
                              navigate('/goals');
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                          >
                            <Target className="w-4 h-4 text-slate-400" />
                            <span>Goals & SIPs</span>
                          </button>

                          <button
                            onClick={() => {
                              setUserDropdownOpen(false);
                              setIsAddHoldingOpen(true);
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-emerald-300 hover:bg-emerald-500/10 transition-colors"
                          >
                            <PlusCircle className="w-4 h-4 text-emerald-400" />
                            <span>Add Holding</span>
                          </button>

                          <button
                            onClick={() => {
                              setUserDropdownOpen(false);
                              setIsBrokerModalOpen(true);
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-amber-300 hover:bg-amber-500/10 transition-colors"
                          >
                            <Link2 className="w-4 h-4 text-amber-400" />
                            <span>Link Demat Apps</span>
                          </button>

                          <button
                            onClick={() => {
                              setUserDropdownOpen(false);
                              navigate('/spend');
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                          >
                            <CreditCard className="w-4 h-4 text-slate-400" />
                            <span>Spend Analysis</span>
                          </button>

                          <button
                            onClick={() => {
                              setUserDropdownOpen(false);
                              navigate('/settings');
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                          >
                            <SettingsIcon className="w-4 h-4 text-slate-400" />
                            <span>Settings & Profile</span>
                          </button>

                          <button
                            onClick={() => {
                              setUserDropdownOpen(false);
                              navigate('/onboarding');
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                          >
                            <RotateCcw className="w-4 h-4 text-emerald-400" />
                            <span>Retake Risk Quiz</span>
                          </button>
                        </div>

                        <div className="pt-1 border-t border-slate-800">
                          <button
                            onClick={handleSignOut}
                            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors"
                          >
                            <LogOut className="w-4 h-4" />
                            <span>Sign out</span>
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Global Modals accessible from navigation */}
      <AddHoldingModal
        isOpen={isAddHoldingOpen}
        onClose={() => setIsAddHoldingOpen(false)}
        onSuccess={() => {
          if (onRefreshData) onRefreshData();
          if (location.pathname !== '/dashboard') {
            navigate('/dashboard');
          }
        }}
      />

      <BrokerConnectModal
        isOpen={isBrokerModalOpen}
        onClose={() => setIsBrokerModalOpen(false)}
        onSuccess={() => {
          if (onRefreshData) onRefreshData();
          if (location.pathname !== '/dashboard') {
            navigate('/dashboard');
          }
        }}
      />
    </>
  );
};
