import React from 'react';
import clsx from 'clsx';
import {
  LayoutDashboard,
  BookOpen,
  Users,
  FileCheck2,
  BarChart3,
  UserCheck,
} from 'lucide-react';

export type NavTab = 'dashboard' | 'courses' | 'groups' | 'assignments' | 'analytics' | 'students';

export interface SidebarProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  isAdmin: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  isAdmin,
}) => {
  const items = [
    { id: 'dashboard' as NavTab, label: 'Overview', icon: LayoutDashboard },
    { id: 'courses' as NavTab, label: 'Courses', icon: BookOpen },
    { id: 'groups' as NavTab, label: isAdmin ? 'All Groups' : 'My Group', icon: Users },
    { id: 'assignments' as NavTab, label: 'Assignments', icon: FileCheck2 },
    ...(isAdmin
      ? [
          { id: 'analytics' as NavTab, label: 'Submission Matrix', icon: BarChart3 },
          { id: 'students' as NavTab, label: 'Student Directory', icon: UserCheck },
        ]
      : []),
  ];

  return (
    <nav className="flex items-center gap-1.5 p-1 bg-surface border border-border rounded-xl shadow-xs overflow-x-auto w-full sm:w-auto">
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;

        return (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={clsx(
              'flex items-center gap-2 px-3.5 py-2 rounded-lg text-fs-xs font-semibold whitespace-nowrap transition-colors cursor-pointer',
              isActive
                ? 'bg-primary text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-muted'
            )}
          >
            <Icon className="w-4 h-4" />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
