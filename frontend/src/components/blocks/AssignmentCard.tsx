import React from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { StatusBadge } from './StatusBadge';
import { Assignment, Submission } from '../../data/mockAssignments';
import { Group } from '../../data/mockGroups';
import { User } from '../../data/mockUsers';
import {
  ExternalLink,
  CheckCircle2,
  Calendar,
  FileText,
  Users,
  User as UserIcon,
  Crown,
  Lock,
  BookOpen,
} from 'lucide-react';
import { formatDate, formatRelativeDays } from '../../utils/formatDate';
import { motion } from 'framer-motion';

export interface AssignmentCardProps {
  assignment: Assignment;
  submission?: Submission;
  currentUser: User | null;
  userGroup: Group | null;
  onOpenOneDrive: (url: string) => void;
  onSubmitPrompt: (assignment: Assignment) => void;
  isSubmitting?: boolean;
}

export const AssignmentCard: React.FC<AssignmentCardProps> = ({
  assignment,
  submission,
  currentUser,
  userGroup,
  onOpenOneDrive,
  onSubmitPrompt,
  isSubmitting = false,
}) => {
  const isGroup = assignment.submissionType === 'group';
  const relative = formatRelativeDays(assignment.dueDate);

  // Determine current submission status
  const currentStatus =
    submission?.status ||
    assignment.submissionStatus ||
    (relative.isOverdue ? 'overdue' : 'pending');

  const isCompleted = currentStatus === 'submitted' || currentStatus === 'acknowledged';

  // Group Leader Authorization logic
  const isLeader = Boolean(
    currentUser && userGroup && (userGroup.leaderId === currentUser.id || userGroup.members?.some(m => m.userId === currentUser.id && m.roleInGroup === 'leader'))
  );

  const groupLeaderMember = userGroup?.members?.find(
    (m) => m.roleInGroup === 'leader' || m.userId === userGroup.leaderId
  );

  const leaderName = groupLeaderMember?.name || (isLeader ? currentUser?.name : 'Designated Leader');

  // Can the current user submit?
  let canSubmit = false;
  let disabledReason: string | null = null;

  if (isCompleted) {
    canSubmit = false;
  } else if (currentUser?.role === 'admin' || currentUser?.role === 'professor') {
    canSubmit = false;
    disabledReason = 'Professors cannot submit assignments';
  } else if (isGroup) {
    if (!userGroup) {
      canSubmit = false;
      disabledReason = 'Form or join a group to submit';
    } else if (!isLeader) {
      canSubmit = false;
      disabledReason = 'Awaiting Group Leader confirmation';
    } else {
      canSubmit = true;
    }
  } else {
    // Individual assignment
    canSubmit = true;
  }

  return (
    <Card hoverable className="flex flex-col justify-between border-border transition-all">
      <div>
        {/* Header & Status */}
        <div className="flex items-start justify-between gap-3 mb-2.5">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="p-1.5 rounded-lg bg-primary/10 text-primary">
                <FileText className="w-4 h-4" />
              </span>
              <h3 className="text-fs-base font-bold text-slate-900 line-clamp-1">
                {assignment.title}
              </h3>
            </div>
            <div className="flex items-center gap-2 text-fs-xs text-slate-500 flex-wrap">
              {assignment.courseCode && (
                <span className="flex items-center gap-1 font-semibold text-slate-700">
                  <BookOpen className="w-3.5 h-3.5 text-primary" />
                  {assignment.courseCode}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                Due: {formatDate(assignment.dueDate)}
              </span>
              <span className="font-semibold text-slate-600">({relative.text})</span>
            </div>
          </div>
          <StatusBadge status={currentStatus} />
        </div>

        {/* Description */}
        <p className="text-fs-sm text-slate-600 line-clamp-3 mb-4 mt-2">
          {assignment.description}
        </p>

        {/* Metadata Badges: Type, Course, and Group Leader */}
        <div className="flex items-center gap-2 flex-wrap mb-4">
          {isGroup ? (
            <Badge variant="secondary" size="sm">
              <Users className="w-3 h-3" />
              Group Assignment
            </Badge>
          ) : (
            <Badge variant="neutral" size="sm">
              <UserIcon className="w-3 h-3" />
              Individual Assignment
            </Badge>
          )}

          {assignment.creatorName && (
            <Badge variant="neutral" size="sm">
              Prof: {assignment.creatorName}
            </Badge>
          )}

          {/* Group Leader Badge */}
          {isGroup && userGroup && (
            <Badge variant={isLeader ? 'primary' : 'neutral'} size="sm">
              <Crown className="w-3 h-3 text-warning" />
              Leader: {leaderName} {isLeader && '(You)'}
            </Badge>
          )}
        </div>

        {/* Confirmation Details Card */}
        {isCompleted && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="p-3 rounded-lg bg-success/10 border border-success/30 text-fs-xs text-slate-700 mb-4"
          >
            <div className="flex items-center gap-1.5 font-bold text-success mb-1">
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.2 }}
              >
                <CheckCircle2 className="w-4 h-4 text-success" />
              </motion.span>
              <span>
                {currentStatus === 'acknowledged' ? 'Submission Acknowledged' : 'Submitted on OneDrive'}
              </span>
            </div>
            <p className="text-slate-600">
              Confirmed for {isGroup ? `group "${userGroup?.name || 'Team'}"` : 'your profile'}
              {submission?.confirmedAt && ` on ${formatDate(submission.confirmedAt)}`}.
            </p>
          </motion.div>
        )}

        {/* Disabled Reason Note */}
        {!isCompleted && disabledReason && (
          <div className="p-2.5 rounded-lg bg-muted text-fs-xs text-slate-600 flex items-center gap-2 mb-4 border border-border">
            <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>{disabledReason}</span>
          </div>
        )}
      </div>

      {/* Action Footer */}
      <div className="pt-3 border-t border-border flex items-center justify-between gap-2 flex-wrap">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onOpenOneDrive(assignment.oneDriveUrl)}
          className="text-primary hover:text-primary-dark"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          Open OneDrive Folder
        </Button>

        {isCompleted ? (
          <Button size="sm" variant="outline" disabled className="text-success border-success/30 bg-success/5">
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.2 }}
              className="inline-flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-success" />
              Acknowledged
            </motion.span>
          </Button>
        ) : (
          <Button
            size="sm"
            variant="primary"
            disabled={!canSubmit || isSubmitting}
            onClick={() => onSubmitPrompt(assignment)}
            title={disabledReason || undefined}
          >
            {isSubmitting ? 'Confirming...' : 'Confirm & Acknowledge Submission'}
          </Button>
        )}
      </div>
    </Card>
  );
};
