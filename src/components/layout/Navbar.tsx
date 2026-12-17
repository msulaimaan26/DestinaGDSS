'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useApp } from '@/lib/context/AppContext';
import { 
  Compass, 
  MapPin, 
  Users, 
  BrainCircuit, 
  ShieldCheck, 
  LogOut, 
  UserCircle2, 
  PlusCircle,
  Menu,
  X,
  ChevronDown
} from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser, logout } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const navLinks = [
    { label: 'Explore Destinations', href: '/destinations', icon: Compass },
    { label: 'Group Trips', href: '/dashboard', icon: Users },
    ...(currentUser?.role === 'admin'
      ? [{ label: 'Admin Portal', href: '/admin', icon: ShieldCheck }]
      : []),
  ];

  const isActive = (path: string) => {
    if (path === '/' && pathname === '/') return true;
    if (path !== '/' && pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Academic Project Tag */}
          <Link href="/" className="flex items-center space-x-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-600 to-emerald-500 flex items-center justify-center text-white shadow-md shadow-teal-500/20 group-hover:scale-105 transition-transform">
              <BrainCircuit className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-lg text-slate-900 tracking-tight">Destina<span className="text-teal-600">GDSS</span></span>
                <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-teal-50 text-teal-700 border border-teal-200">AI mini-project</span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium">Group Decision Support System</p>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center space-x-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? 'bg-teal-50 text-teal-700 border border-teal-200/60'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${active ? 'text-teal-600' : 'text-slate-400'}`} />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Action Items & Switcher */}
          <div className="hidden md:flex items-center space-x-3">
            <Link
              href="/trips/new"
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-teal-600 hover:bg-teal-700 text-white shadow-sm transition-all shadow-teal-600/20"
            >
              <PlusCircle className="w-4 h-4" />
              <span>New Trip</span>
            </Link>

            {/* Quick Evaluator / User Switcher */}
            <div className="relative">
              {currentUser ? (
                <div className="flex items-center space-x-2 pl-2 border-l border-slate-200">
                  <button
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center space-x-2.5 p-1.5 rounded-lg hover:bg-slate-100 transition-colors border border-transparent hover:border-slate-200"
                    title="Account menu"
                  >
                    <img
                      src={currentUser.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80'}
                      alt={currentUser.name}
                      className="w-8 h-8 rounded-full object-cover ring-2 ring-teal-500/30"
                    />
                    <div className="text-left hidden lg:block">
                      <p className="text-xs font-bold text-slate-800 line-clamp-1">{currentUser.name}</p>
                      <p className="text-[10px] text-teal-600 font-semibold uppercase">{currentUser.role}</p>
                    </div>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                  {/* Account Dropdown */}
                  {userDropdownOpen && (
                    <div 
                      className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50"
                      onMouseLeave={() => setUserDropdownOpen(false)}
                    >
                      <div className="px-3 py-2 border-b border-slate-100">
                        <p className="text-xs font-bold text-slate-900 truncate">{currentUser.name}</p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {currentUser.username ? `@${currentUser.username}` : currentUser.email}
                        </p>
                        <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-teal-50 text-teal-700">
                          {currentUser.role === 'admin' ? 'Administrator' : 'Member'}
                        </span>
                      </div>

                      <div className="py-1 px-2 space-y-0.5">
                        <Link
                          href="/profile"
                          onClick={() => setUserDropdownOpen(false)}
                          className="w-full flex items-center space-x-2 px-2 py-1.5 text-xs text-slate-700 hover:bg-slate-100 rounded-md transition-colors font-medium"
                        >
                          <UserCircle2 className="w-3.5 h-3.5 text-slate-500" />
                          <span>Profile Settings</span>
                        </Link>
                        <button
                          onClick={async () => {
                            await logout();
                            setUserDropdownOpen(false);
                            router.push('/auth/login');
                          }}
                          className="w-full flex items-center space-x-2 px-2 py-1.5 text-xs text-red-600 hover:bg-red-50 rounded-md transition-colors font-medium"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <Link
                    href="/auth/login"
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                  >
                    Log In
                  </Link>
                  <Link
                    href="/auth/register"
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-teal-600 hover:bg-teal-700 text-white transition-colors"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>

          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:outline-none"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-2 pb-4 space-y-2">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/trips/new"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-center px-4 py-2 rounded-lg text-sm font-semibold bg-teal-600 text-white"
          >
            Create New Trip
          </Link>
          {currentUser ? (
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between px-2">
              <Link
                href="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="text-xs font-semibold text-slate-700 hover:text-teal-600"
              >
                {currentUser.name} ({currentUser.role})
              </Link>
              <button
                onClick={async () => {
                  await logout();
                  setMobileMenuOpen(false);
                  router.push('/auth/login');
                }}
                className="text-xs font-semibold text-red-600"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div className="pt-2 border-t border-slate-100 flex gap-2">
              <Link
                href="/auth/login"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 text-center px-3 py-2 rounded-lg text-xs font-semibold border border-slate-200 text-slate-700"
              >
                Log In
              </Link>
              <Link
                href="/auth/register"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 text-center px-3 py-2 rounded-lg text-xs font-semibold bg-slate-900 text-white"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
