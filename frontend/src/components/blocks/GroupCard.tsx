import React from 'react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Group } from '../../data/mockGroups';
import { Users, Crown, UserPlus, Calendar, Trash2 } from 'lucide-react';
import { formatDate } from '../../utils/formatDate';

export interface GroupCardProps {
  group: Group;
  currentUserId?: string;
  onInviteMember?: (group: Group) => void;
  onDissolveGroup?: (group: Group) => void;
  canInvite?: boolean;
}

export const GroupCard: React.FC<GroupCardProps> = ({
  group,
  currentUserId,
  onInviteMember,
  onDissolveGroup,
  canInvite = true,
}) => {
  const isLeader = group.members.some(
    (m) => m.userId === currentUserId && m.roleInGroup === 'leader'
  ) || group.createdBy === currentUserId;
  return (
    <Card className="flex flex-col justify-between border-slate-200">
      <div>
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-secondary/10 text-secondary flex items-center justify-center font-bold">
                <Users className="w-4 h-4" />
              </div>
              <h3 className="text-fs-base font-bold text-slate-900">{group.name}</h3>
            </div>
            <div className="flex items-center gap-1 text-fs-xs text-slate-400 mt-1">
              <Calendar className="w-3 h-3" />
              <span>Formed {formatDate(group.createdAt)}</span>
            </div>
          </div>

          <Badge variant="neutral">
            {group.members.length} {group.members.length === 1 ? 'member' : 'members'}
          </Badge>
        </div>

        <div className="mt-4">
          <p className="text-fs-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
            Team Members
          </p>
          <div className="divide-y divide-border">
            {group.members.map((member) => {
              const isCurrentUser = member.userId === currentUserId;
              const isLeader = member.roleInGroup === 'leader';

              return (
                <div key={member.userId} className="py-2 flex items-center justify-between text-fs-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-[10px]">
                      {member.name.charAt(0)}
                    </div>
                    <div>
                      <span className="font-semibold text-slate-800">
                        {member.name} {isCurrentUser && '(You)'}
                      </span>
                      <p className="text-[11px] text-slate-400">
                        {member.email} {member.studentId && `• ${member.studentId}`}
                      </p>
                    </div>
                  </div>
                  {isLeader ? (
                    <Badge variant="primary" size="sm">
                      <Crown className="w-3 h-3 text-amber-500" /> Leader
                    </Badge>
                  ) : (
                    <Badge variant="neutral" size="sm">
                      Member
                    </Badge>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="pt-4 mt-3 border-t border-border flex items-center justify-between gap-2">
        {isLeader && onDissolveGroup ? (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => onDissolveGroup(group)}
            className="text-danger hover:bg-danger/10 text-fs-xs"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Dissolve Group
          </Button>
        ) : (
          <div />
        )}

        {canInvite && onInviteMember && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => onInviteMember(group)}
            className="w-full sm:w-auto"
          >
            <UserPlus className="w-3.5 h-3.5" />
            Add Member
          </Button>
        )}
      </div>
    </Card>
  );
};
