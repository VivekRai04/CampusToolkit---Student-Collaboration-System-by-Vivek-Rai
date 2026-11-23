import React from 'react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { User } from '../../data/mockUsers';
import { Shield, GraduationCap, KeyRound, Edit3 } from 'lucide-react';

export interface UserCardProps {
  user: User;
  onOpenChangePassword?: () => void;
  onOpenEditProfile?: () => void;
}

export const UserCard: React.FC<UserCardProps> = ({
  user,
  onOpenChangePassword,
  onOpenEditProfile,
}) => {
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
              {user.email} {user.studentId && `• Student ID: ${user.studentId}`} • {user.department}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onOpenEditProfile && (
            <Button
              variant="outline"
              size="sm"
              onClick={onOpenEditProfile}
              className="text-xs"
            >
              <Edit3 className="w-3.5 h-3.5" />
              Edit Name
            </Button>
          )}

          {onOpenChangePassword && (
            <Button
              variant="outline"
              size="sm"
              onClick={onOpenChangePassword}
              className="text-xs"
            >
              <KeyRound className="w-3.5 h-3.5" />
              Change Password
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
};
