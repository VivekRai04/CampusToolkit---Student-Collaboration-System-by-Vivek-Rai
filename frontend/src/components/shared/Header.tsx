import React from 'react';
import { User } from '../../data/mockUsers';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Shield, GraduationCap, RotateCcw, Layers, LogOut, KeyRound } from 'lucide-react';

export interface HeaderProps {
  currentUser: User | null;
  onResetData: () => void;
  onLogout: () => void;
  onOpenChangePassword: () => void;
  onOpenEditProfile: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  onResetData,
  onLogout,
  onOpenChangePassword,
  onOpenEditProfile,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full bg-surface/95 backdrop-blur border-b border-border shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white shadow-sm font-black">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-fs-lg text-slate-900 tracking-tight">
                Joineazy
              </span>
              <span className="text-[11px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-primary/10 text-primary border border-primary/20">
                Portal
              </span>
            </div>
            <p className="hidden sm:block text-[11px] text-slate-400">
              Student, Group & Assignment Management
            </p>
          </div>
        </div>

        {/* User Pill & Account Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {currentUser && (
            <>
              <div className="flex items-center gap-2 bg-muted/70 px-3 py-1.5 rounded-xl border border-border">
                {currentUser.role === 'admin' ? (
                  <Shield className="w-4 h-4 text-primary" />
                ) : (
                  <GraduationCap className="w-4 h-4 text-secondary" />
                )}
                <div className="text-left hidden sm:block">
                  <p className="text-fs-xs font-bold text-slate-800 leading-tight">
                    {currentUser.name}
                  </p>
                  <p className="text-[10px] text-slate-400 leading-none">
                    {currentUser.role === 'admin' ? 'Administrator' : `ID: ${currentUser.studentId || 'Student'}`}
                  </p>
                </div>
                <Badge variant={currentUser.role === 'admin' ? 'primary' : 'secondary'} size="sm">
                  {currentUser.role.toUpperCase()}
                </Badge>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={onOpenEditProfile}
                title="Edit Full Name"
                className="text-slate-600 hover:text-slate-900"
              >
                <span className="inline">Edit Name</span>
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={onOpenChangePassword}
                title="Change Password"
                className="text-slate-600 hover:text-slate-900"
              >
                <KeyRound className="w-4 h-4" />
                <span className="hidden md:inline">Change Password</span>
              </Button>

              <Button
                variant="ghost"
                size="sm"
                onClick={onLogout}
                title="Sign Out"
                className="text-danger hover:bg-danger/10"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden md:inline">Sign Out</span>
              </Button>
            </>
          )}

          <Button
            variant="ghost"
            size="sm"
            onClick={onResetData}
            title="Reset Mock Data to Initial Seeds"
            className="text-slate-400 hover:text-slate-700"
          >
            <RotateCcw className="w-4 h-4" />
            <span className="hidden lg:inline">Reset</span>
          </Button>
        </div>
      </div>
    </header>
  );
};
