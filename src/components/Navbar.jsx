"use client";

import React from 'react';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { FileText, LogOut, ShieldAlert, History, User } from 'lucide-react';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/5 glass">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-primary to-accent shadow-lg shadow-primary/20">
                <FileText className="h-5 w-5 text-white" />
              </div>
              <span className="bg-gradient-to-r from-white to-gray-400 bg-clip-text text-xl font-bold tracking-tight text-transparent">
                MegaPDF
              </span>
            </Link>
          </div>

          {/* Nav Items */}
          <nav className="flex items-center gap-4 sm:gap-6">
            <Link href="/" className="text-sm font-medium text-muted-foreground hover:text-white transition-colors">
              All Tools
            </Link>

            {user && (
              <>
                <Link href="/history" className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-white transition-colors">
                  <History className="h-4 w-4" />
                  <span className="hidden sm:inline">My History</span>
                </Link>
                {isAdmin() && (
                  <Link href="/admin" className="flex items-center gap-1.5 text-sm font-medium text-accent hover:text-accent/80 transition-colors">
                    <ShieldAlert className="h-4 w-4" />
                    <span className="hidden sm:inline">Admin</span>
                  </Link>
                )}

                <div className="h-4 w-px bg-white/10" />

                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5 text-sm text-white/90 font-medium">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span className="max-w-[120px] truncate hidden md:inline">{user.email}</span>
                  </div>
                  <button
                    onClick={logout}
                    className="flex items-center gap-1 rounded-lg border border-white/5 bg-white/5 hover:bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition-colors"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Logout</span>
                  </button>
                </div>
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
