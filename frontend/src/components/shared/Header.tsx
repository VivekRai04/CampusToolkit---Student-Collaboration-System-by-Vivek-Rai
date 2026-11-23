import React from 'react';
import { User } from '../../data/mockUsers';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Shield, GraduationCap, RotateCcw, Layers } from 'lucide-react';

export interface HeaderProps {
  currentUser: User | null;
  onResetData: () => void;
  onToggleRole?: () => void;
  onSelectUser: (user: User) => void;
  allUsers: User[];
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  onResetData,
  onSelectUser,
  allUsers,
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

        {/* User Pill & Quick Switchers */}
        <div className="flex items-center gap-2 sm:gap-3">
          {currentUser && (
            <div className="hidden md:flex items-center gap-2 bg-muted/70 px-3 py-1.5 rounded-xl border border-border">
              {currentUser.role === 'admin' ? (
                <Shield className="w-4 h-4 text-primary" />
              ) : (
                <GraduationCap className="w-4 h-4 text-secondary" />
              )}
              <div className="text-left">
                <p className="text-fs-xs font-bold text-slate-800 leading-tight">
                  {currentUser.name}
                </p>
                <p className="text-[10px] text-slate-400 leading-none">
                  {currentUser.role === 'admin' ? 'Administrator' : `Student (${currentUser.studentId || 'Active'})`}
                </p>
              </div>
              <Badge variant={currentUser.role === 'admin' ? 'primary' : 'secondary'} size="sm">
                {currentUser.role.toUpperCase()}
              </Badge>
            </div>
          )}

          {/* Quick profile switch dropdown */}
          <select
            value={currentUser?.id || ''}
            onChange={(e) => {
              const selected = allUsers.find((u) => u.id === e.target.value);
              if (selected) onSelectUser(selected);
            }}
            aria-label="Switch User Profile"
            className="text-fs-xs font-semibold px-2.5 py-1.5 rounded-lg border border-border bg-surface text-slate-700 hover:bg-muted cursor-pointer outline-none focus:border-primary"
          >
            {allUsers.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} ({u.role === 'admin' ? 'Prof / Admin' : 'Student'})
              </option>
            ))}
          </select>

          <Button
            variant="ghost"
            size="sm"
            onClick={onResetData}
            title="Reset Mock Data to Seeds"
            className="text-slate-500 hover:text-slate-900"
          >
            <RotateCcw className="w-4 h-4" />
            <span className="hidden sm:inline">Reset Data</span>
          </Button>
        </div>
      </div>
    </header>
  );
};
