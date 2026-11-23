import React from 'react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { User } from '../../data/mockUsers';
import { UserCheck, Shield, GraduationCap, RefreshCw } from 'lucide-react';

export interface UserCardProps {
  user: User;
  onSwitchUser?: (user: User) => void;
  allUsers?: User[];
}

export const UserCard: React.FC<UserCardProps> = ({ user, onSwitchUser, allUsers = [] }) => {
  const isAdmin = user.role === 'admin';

  return (
    <Card className="bg-gradient-to-br from-surface to-slate-50/60 border border-border">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold text-fs-lg border border-primary/20">
            {isAdmin ? <Shield className="w-6 h-6 text-primary" /> : <GraduationCap className="w-6 h-6 text-secondary" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-fs-lg font-bold text-slate-900">{user.name}</h2>
              <Badge variant={isAdmin ? 'primary' : 'secondary'}>
                {isAdmin ? 'Professor / Admin' : 'Student'}
              </Badge>
            </div>
            <p className="text-fs-xs text-slate-500 mt-0.5">
              {user.email} {user.studentId && `• ID: ${user.studentId}`} • {user.department}
            </p>
          </div>
        </div>

        {onSwitchUser && allUsers.length > 0 && (
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mr-1 flex items-center gap-1">
              <RefreshCw className="w-3 h-3" /> Quick Switch:
            </span>
            {allUsers.map((u) => {
              const active = u.id === user.id;
              return (
                <Button
                  key={u.id}
                  variant={active ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => onSwitchUser(u)}
                  className="text-xs"
                >
                  <UserCheck className="w-3 h-3" />
                  {u.name.split(' ')[0]} ({u.role === 'admin' ? 'Prof' : 'Student'})
                </Button>
              );
            })}
          </div>
        )}
      </div>
    </Card>
  );
};
