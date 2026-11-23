import React from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { StatusBadge } from './StatusBadge';
import { Assignment, Submission } from '../../data/mockAssignments';
import { ExternalLink, CheckCircle2, Calendar, FileText } from 'lucide-react';
import { formatDate, formatRelativeDays } from '../../utils/formatDate';

export interface AssignmentCardProps {
  assignment: Assignment;
  submission?: Submission;
  hasGroup: boolean;
  onOpenOneDrive: (url: string) => void;
  onSubmitPrompt: (assignment: Assignment) => void;
  targetGroupName?: string;
}

export const AssignmentCard: React.FC<AssignmentCardProps> = ({
  assignment,
  submission,
  hasGroup,
  onOpenOneDrive,
  onSubmitPrompt,
  targetGroupName,
}) => {
  const isSubmitted = Boolean(submission);
  const relative = formatRelativeDays(assignment.dueDate);
  const status = isSubmitted ? 'submitted' : relative.isOverdue ? 'overdue' : 'pending';

  return (
    <Card hoverable className="flex flex-col justify-between border-slate-200">
      <div>
        <div className="flex items-start justify-between gap-3 mb-2.5">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="p-1.5 rounded-lg bg-primary/10 text-primary">
                <FileText className="w-4 h-4" />
              </span>
              <h3 className="text-fs-base font-bold text-slate-900 line-clamp-1">
                {assignment.title}
              </h3>
            </div>
            <div className="flex items-center gap-2 text-fs-xs text-slate-500">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                Due: {formatDate(assignment.dueDate)}
              </span>
              <span className="font-semibold text-slate-600">({relative.text})</span>
            </div>
          </div>
          <StatusBadge status={status} />
        </div>

        <p className="text-fs-sm text-slate-600 line-clamp-3 mb-4 mt-2">
          {assignment.description}
        </p>

        <div className="flex items-center gap-2 flex-wrap mb-4">
          <Badge variant="neutral" size="sm">
            Target: {assignment.assignedTo === 'all' ? 'All Groups' : targetGroupName || 'Specific Team'}
          </Badge>
          {assignment.creatorName && (
            <Badge variant="neutral" size="sm">
              Prof: {assignment.creatorName}
            </Badge>
          )}
        </div>

        {isSubmitted && submission && (
          <div className="p-3 rounded-lg bg-success/5 border border-success/20 text-fs-xs text-slate-700 mb-4">
            <div className="flex items-center gap-1.5 font-semibold text-success mb-1">
              <CheckCircle2 className="w-4 h-4" />
              OneDrive Upload Confirmed
            </div>
            <p className="text-slate-500">
              Submitted by <strong>{submission.submittedByName}</strong> on {formatDate(submission.confirmedAt)}.
            </p>
          </div>
        )}
      </div>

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

        <Button
          size="sm"
          variant={isSubmitted ? 'outline' : 'primary'}
          disabled={!hasGroup || isSubmitted}
          onClick={() => onSubmitPrompt(assignment)}
          title={!hasGroup ? 'You must form or join a group first' : undefined}
        >
          {isSubmitted ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 text-success" />
              Completed
            </>
          ) : (
            'Confirm Submission'
          )}
        </Button>
      </div>
    </Card>
  );
};
