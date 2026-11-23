import React from 'react';
import { Header } from './Header';
import { User } from '../../data/mockUsers';

export interface LayoutProps {
  currentUser: User | null;
  onResetData: () => void;
  onLogout: () => void;
  onOpenChangePassword: () => void;
  onOpenEditProfile: () => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({
  currentUser,
  onResetData,
  onLogout,
  onOpenChangePassword,
  onOpenEditProfile,
  children,
}) => {
  return (
    <div className="min-h-screen flex flex-col bg-background text-slate-800">
      <Header
        currentUser={currentUser}
        onResetData={onResetData}
        onLogout={onLogout}
        onOpenChangePassword={onOpenChangePassword}
        onOpenEditProfile={onOpenEditProfile}
      />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {children}
      </main>
      <footer className="border-t border-border bg-surface py-4 text-center text-fs-xs text-slate-500">
        <p>
          Joineazy Full-Stack Prototype • Student, Group & Assignment Management System
        </p>
      </footer>
    </div>
  );
};
