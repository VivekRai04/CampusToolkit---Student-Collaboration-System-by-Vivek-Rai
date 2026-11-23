import React, { useState } from 'react';
import { User } from '../../data/mockUsers';
import { Group } from '../../data/mockGroups';
import { Assignment, Submission } from '../../data/mockAssignments';
import { GroupCard } from '../blocks/GroupCard';
import { AssignmentCard } from '../blocks/AssignmentCard';
import { Progress } from '../ui/Progress';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Modal } from '../ui/Modal';
import {
  Users,
  CheckCircle2,
  ExternalLink,
  AlertCircle,
  FileText,
  ShieldCheck,
} from 'lucide-react';

export interface StudentDashboardSectionProps {
  currentUser: User;
  userGroup: Group | null;
  groups: Group[];
  assignments: Assignment[];
  groupSubmissionsMap: Map<string, Submission>;
  groupStats: { total: number; submitted: number; percent: number };
  onOpenCreateGroupModal: () => void;
  onOpenInviteMemberModal: (group: Group) => void;
  onDissolveGroup?: (group: Group) => Promise<void> | void;
  onConfirmSubmission: (assignmentId: string, notes?: string) => Promise<void>;
  filterTab?: 'all' | 'dashboard' | 'groups' | 'assignments';
}

export const StudentDashboardSection: React.FC<StudentDashboardSectionProps> = ({
  currentUser,
  userGroup,
  groups,
  assignments,
  groupSubmissionsMap,
  groupStats,
  onOpenCreateGroupModal,
  onOpenInviteMemberModal,
  onDissolveGroup,
  onConfirmSubmission,
  filterTab = 'all',
}) => {
  // Two-Step Verification Modal State
  const [activePromptAssignment, setActivePromptAssignment] = useState<Assignment | null>(null);
  const [hasConfirmedOneDrive, setHasConfirmedOneDrive] = useState(false);
  const [submissionNotes, setSubmissionNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleOpenSubmissionModal = (asg: Assignment) => {
    setActivePromptAssignment(asg);
    setHasConfirmedOneDrive(false);
    setSubmissionNotes('');
  };

  const handleCloseSubmissionModal = () => {
    setActivePromptAssignment(null);
    setHasConfirmedOneDrive(false);
    setSubmissionNotes('');
  };

  const handleExecuteTwoStepSubmission = async () => {
    if (!activePromptAssignment || !hasConfirmedOneDrive) return;
    setIsSubmitting(true);
    try {
      await onConfirmSubmission(activePromptAssignment.id, submissionNotes);
      handleCloseSubmissionModal();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenOneDrive = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const showGroupSection = filterTab === 'all' || filterTab === 'groups';
  const showAssignmentSection = filterTab === 'all' || filterTab === 'assignments';

  return (
    <div className="space-y-8">
      {/* Group & Progress Overview Banner */}
      {showGroupSection && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-fs-xl font-bold text-slate-900">My Project Group</h2>
              <p className="text-fs-xs text-slate-500">
                Collaborate with peers, invite members, and track your group submission roster.
              </p>
            </div>
            {!userGroup && (
              <Button size="sm" onClick={onOpenCreateGroupModal}>
                <Users className="w-4 h-4" />
                Form a Group
              </Button>
            )}
          </div>

          {userGroup ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <GroupCard
                  group={userGroup}
                  currentUserId={currentUser.id}
                  onInviteMember={onOpenInviteMemberModal}
                  onDissolveGroup={onDissolveGroup}
                  canInvite={true}
                />
              </div>

              {/* Progress Summary Card */}
              <Card className="flex flex-col justify-between border-slate-200 bg-gradient-to-br from-surface to-blue-50/30">
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="p-2 rounded-lg bg-primary/10 text-primary">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-fs-base font-bold text-slate-900">Group Milestone Progress</h3>
                      <p className="text-fs-xs text-slate-500">OneDrive confirmed submissions</p>
                    </div>
                  </div>

                  <div className="my-4">
                    <Progress
                      value={groupStats.percent}
                      color={groupStats.percent === 100 ? 'success' : 'primary'}
                      label="Completed Deliverables"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-3 border-t border-border text-center">
                    <div className="p-2.5 rounded-lg bg-surface border border-border">
                      <p className="text-fs-xs text-slate-400 font-semibold">Submissions</p>
                      <p className="text-fs-xl font-extrabold text-slate-800">
                        {groupStats.submitted} / {groupStats.total}
                      </p>
                    </div>
                    <div className="p-2.5 rounded-lg bg-surface border border-border">
                      <p className="text-fs-xs text-slate-400 font-semibold">Status</p>
                      <p className="text-fs-sm font-bold text-success flex items-center justify-center gap-1 mt-1">
                        {groupStats.percent === 100 ? (
                          <>
                            <CheckCircle2 className="w-4 h-4" /> All Clear
                          </>
                        ) : (
                          `${groupStats.total - groupStats.submitted} Pending`
                        )}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 p-2.5 rounded-lg bg-blue-50/70 border border-blue-100 text-[11px] text-blue-800">
                  Submitting an assignment records a submission for your entire group!
                </div>
              </Card>
            </div>
          ) : (
            <Card className="text-center py-10 px-4 border-dashed border-2 border-slate-300">
              <div className="w-12 h-12 rounded-full bg-primary/10 text-primary mx-auto flex items-center justify-center mb-3">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-fs-lg font-bold text-slate-900">You are not in a group yet</h3>
              <p className="text-fs-sm text-slate-500 max-w-md mx-auto mt-1 mb-4">
                To submit assignments, students must collaborate in groups. Create a new group or ask a teammate to add you.
              </p>
              <Button onClick={onOpenCreateGroupModal}>
                <Users className="w-4 h-4" />
                Create Group Now
              </Button>
            </Card>
          )}
        </div>
      )}

      {/* Assignments Section */}
      {showAssignmentSection && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-fs-xl font-bold text-slate-900">Active Course Assignments</h2>
              <p className="text-fs-xs text-slate-500">
                View posted tasks, access OneDrive submission folders, and confirm your group deliverables.
              </p>
            </div>
          </div>

          {!userGroup && (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 flex items-start gap-3 mb-6">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-fs-xs">
                <span className="font-bold">Group Required for Submissions:</span> You can preview assignments and view OneDrive links, but you must form or join a group before confirming a submission.
              </div>
            </div>
          )}

          {assignments.length === 0 ? (
            <Card className="text-center py-10">
              <FileText className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-fs-sm text-slate-500">No active assignments posted at this time.</p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {assignments.map((asg) => {
                const sub = groupSubmissionsMap.get(asg.id);
                const targetGroup = groups.find((g) => g.id === asg.assignedTo);

                return (
                  <AssignmentCard
                    key={asg.id}
                    assignment={asg}
                    submission={sub}
                    hasGroup={Boolean(userGroup)}
                    onOpenOneDrive={handleOpenOneDrive}
                    onSubmitPrompt={handleOpenSubmissionModal}
                    targetGroupName={targetGroup?.name}
                  />
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Two-Step Verification Modal */}
      <Modal
        isOpen={Boolean(activePromptAssignment)}
        onClose={handleCloseSubmissionModal}
        title="Confirm Assignment Submission"
        description="Two-Step Verification for External OneDrive Upload"
      >
        {activePromptAssignment && (
          <div className="space-y-5">
            <div className="p-4 rounded-xl bg-slate-50 border border-border">
              <h4 className="text-fs-sm font-bold text-slate-900 mb-1">
                {activePromptAssignment.title}
              </h4>
              <p className="text-fs-xs text-slate-500 line-clamp-2 mb-3">
                {activePromptAssignment.description}
              </p>

              <div className="flex items-center justify-between text-fs-xs pt-2 border-t border-slate-200">
                <span className="text-slate-500">OneDrive Folder:</span>
                <button
                  type="button"
                  onClick={() => handleOpenOneDrive(activePromptAssignment.oneDriveUrl)}
                  className="text-primary hover:underline font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Open OneDrive Link
                </button>
              </div>
            </div>

            {/* Step 2: Verification Checkbox */}
            <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 space-y-3">
              <label className="flex items-start gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={hasConfirmedOneDrive}
                  onChange={(e) => setHasConfirmedOneDrive(e.target.checked)}
                  className="mt-1 w-4 h-4 text-primary rounded border-slate-300 focus:ring-primary cursor-pointer"
                />
                <div className="text-fs-xs">
                  <span className="font-bold text-slate-900 block">
                    Step 2: Confirm External Upload
                  </span>
                  <span className="text-slate-600">
                    "Yes, our group ({userGroup?.name}) has uploaded all required deliverable files to the OneDrive folder."
                  </span>
                </div>
              </label>

              <div className="pt-2">
                <label className="block text-fs-xs font-semibold text-slate-700 mb-1">
                  Submission Notes / Deliverable Remarks (Optional):
                </label>
                <input
                  type="text"
                  value={submissionNotes}
                  onChange={(e) => setSubmissionNotes(e.target.value)}
                  placeholder="e.g. Uploaded final PDF and GitHub repo zip"
                  className="w-full px-3 py-1.5 rounded-lg text-fs-xs bg-surface border border-border focus:border-primary outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
              <Button
                variant="outline"
                size="sm"
                onClick={handleCloseSubmissionModal}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                variant="success"
                disabled={!hasConfirmedOneDrive}
                isLoading={isSubmitting}
                onClick={handleExecuteTwoStepSubmission}
              >
                <CheckCircle2 className="w-4 h-4" />
                Confirm & Record Submission
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
