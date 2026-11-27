import React from 'react';
import { Header } from './Header';
import { User } from '../../data/mockUsers';

export interface LayoutProps {
  currentUser: User | null;
  onLogout: () => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({
  currentUser,
  onLogout,
  children,
}) => {
  return (
    <div className="min-h-screen flex flex-col bg-background text-slate-800">
      <Header
        currentUser={currentUser}
        onLogout={onLogout}
      />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {children}
      </main>
      <footer className="border-t border-border bg-surface py-4 text-center text-fs-xs text-slate-500">
        <p>
          CampusToolkit • Student, Group & Assignment Management System • Developed by Vivek Santhosh Rai (M.Sc. IT)
        </p>
      </footer>
    </div>
  );
};
