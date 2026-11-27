import React, { useState, useMemo } from 'react';
import { User } from '../../data/mockUsers';
import { Group } from '../../data/mockGroups';
import { Assignment, Submission } from '../../data/mockAssignments';
import { Course } from '../../data/mockCourses';
import { GroupCard } from '../blocks/GroupCard';
import { AssignmentCard } from '../blocks/AssignmentCard';
import { CourseCard } from '../blocks/CourseCard';
import { Progress } from '../ui/Progress';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Modal } from '../ui/Modal';
import { Badge } from '../ui/Badge';
import {
  Users,
  CheckCircle2,
  ExternalLink,
  AlertCircle,
  FileText,
  ShieldCheck,
  BookOpen,
  ArrowLeft,
  GraduationCap,
  Sparkles,
} from 'lucide-react';
import { motion } from 'framer-motion';

export interface StudentDashboardSectionProps {
  currentUser: User;
  courses: Course[];
  activeCourseId: string | null;
  onSelectCourse: (course: Course | null) => void;
  userGroup: Group | null;
  groups: Group[];
  assignments: Assignment[];
  submissionsMap: Map<string, Submission>;
  completionStats: { total: number; submitted: number; percent: number };
  onOpenCreateGroupModal: () => void;
  onOpenInviteMemberModal: (group: Group) => void;
  onDissolveGroup?: (group: Group) => Promise<void> | void;
  onConfirmSubmission: (assignment: Assignment, notes?: string) => Promise<any>;
  filterTab?: 'all' | 'dashboard' | 'courses' | 'groups' | 'assignments';
}

export const StudentDashboardSection: React.FC<StudentDashboardSectionProps> = ({
  currentUser,
  courses,
  activeCourseId,
  onSelectCourse,
  userGroup,
  groups,
  assignments,
  submissionsMap,
  completionStats,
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
  const [submissionSuccessNotice, setSubmissionSuccessNotice] = useState(false);

  const activeCourse = courses.find((c) => c.id === activeCourseId) || null;

  const handleOpenSubmissionModal = (asg: Assignment) => {
    setActivePromptAssignment(asg);
    setHasConfirmedOneDrive(false);
    setSubmissionNotes('');
    setSubmissionSuccessNotice(false);
  };

  const handleCloseSubmissionModal = () => {
    setActivePromptAssignment(null);
    setHasConfirmedOneDrive(false);
    setSubmissionNotes('');
    setSubmissionSuccessNotice(false);
  };

  const handleExecuteTwoStepSubmission = async () => {
    if (!activePromptAssignment || !hasConfirmedOneDrive) return;
    setIsSubmitting(true);
    try {
      await onConfirmSubmission(activePromptAssignment, submissionNotes);
      setSubmissionSuccessNotice(true);
      setTimeout(() => {
        handleCloseSubmissionModal();
      }, 1400);
    } catch (err: any) {
      alert(err.message || 'Submission failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenOneDrive = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  // Filter assignments based on selected course and valid active courses
  const validCourseIds = useMemo(() => new Set(courses.map((c) => c.id)), [courses]);

  const displayedAssignments = useMemo(() => {
    const valid = assignments.filter((a) => validCourseIds.has(a.courseId));
    if (activeCourse) {
      return valid.filter((a) => a.courseId === activeCourse.id);
    }
    return valid;
  }, [assignments, validCourseIds, activeCourse]);

  const showCoursesSection = filterTab === 'all' || filterTab === 'courses' || filterTab === 'dashboard';
  const showGroupSection = filterTab === 'all' || filterTab === 'groups';
  const showAssignmentSection = filterTab === 'all' || filterTab === 'assignments';

  return (
    <div className="space-y-8">
      {/* Active Course Portal Header / Switcher */}
      {activeCourse && (
        <div className="p-4 rounded-xl bg-surface border border-primary/20 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onSelectCourse(null)}
              className="text-slate-600 hover:text-primary"
            >
              <ArrowLeft className="w-4 h-4" />
              All Courses
            </Button>
            <div>
              <div className="flex items-center gap-2">
                <Badge variant="primary" size="sm">
                  {activeCourse.code}
                </Badge>
                <h2 className="text-fs-lg font-bold text-slate-900">{activeCourse.title}</h2>
              </div>
              {activeCourse.professorName && (
                <p className="text-fs-xs text-slate-500 flex items-center gap-1 mt-0.5">
                  <GraduationCap className="w-3.5 h-3.5 text-slate-400" />
                  Instructor: {activeCourse.professorName}
                </p>
              )}
            </div>
          </div>

          <div className="w-full md:w-64">
            <Progress
              value={completionStats.percent}
              color={completionStats.percent === 100 ? 'success' : 'primary'}
              label="Course Completion"
            />
          </div>
        </div>
      )}

      {/* 1. Courses Section: Responsive Grid (grid-cols-1 md:grid-cols-2 lg:grid-cols-3) */}
      {showCoursesSection && !activeCourse && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-fs-xl font-bold text-slate-900">Enrolled Courses</h2>
              <p className="text-fs-xs text-slate-500">
                Click any course card below to launch its dedicated assignment portal and submission tracker.
              </p>
            </div>
            <Badge variant="neutral" size="sm">
              <BookOpen className="w-3.5 h-3.5 text-primary" />
              {courses.length} Enrolled
            </Badge>
          </div>

          {courses.length === 0 ? (
            <Card className="text-center py-10 border-dashed border-2 border-slate-300">
              <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <h3 className="text-fs-base font-bold text-slate-800">No Courses Enrolled Yet</h3>
              <p className="text-fs-xs text-slate-500 max-w-sm mx-auto mt-1">
                Your professor will enroll you into courses. Check back shortly or contact your instructor.
              </p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.map((course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  role="student"
                  isActive={activeCourseId === course.id}
                  onSelectCourse={onSelectCourse}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* 2. Group & Progress Overview Banner */}
      {showGroupSection && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-fs-xl font-bold text-slate-900">My Project Group</h2>
              <p className="text-fs-xs text-slate-500">
                Group deliverables must be confirmed and acknowledged by the designated Group Leader.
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
              <Card className="flex flex-col justify-between border-border bg-surface">
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="p-2 rounded-lg bg-primary/10 text-primary">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-fs-base font-bold text-slate-900">
                        {activeCourse ? `${activeCourse.code} Progress` : 'Total Submissions'}
                      </h3>
                      <p className="text-fs-xs text-slate-500">OneDrive confirmed deliverables</p>
                    </div>
                  </div>

                  <div className="my-4">
                    <Progress
                      value={completionStats.percent}
                      color={completionStats.percent === 100 ? 'success' : 'primary'}
                      label="Completed Deliverables"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-3 border-t border-border text-center">
                    <div className="p-2.5 rounded-lg bg-surface border border-border">
                      <p className="text-fs-xs text-slate-400 font-semibold">Submissions</p>
                      <p className="text-fs-xl font-extrabold text-slate-800">
                        {completionStats.submitted} / {completionStats.total}
                      </p>
                    </div>
                    <div className="p-2.5 rounded-lg bg-surface border border-border">
                      <p className="text-fs-xs text-slate-400 font-semibold">Status</p>
                      <p className="text-fs-sm font-bold text-success flex items-center justify-center gap-1 mt-1">
                        {completionStats.percent === 100 ? (
                          <>
                            <CheckCircle2 className="w-4 h-4" /> All Clear
                          </>
                        ) : (
                          `${completionStats.total - completionStats.submitted} Pending`
                        )}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 p-2.5 rounded-lg bg-primary/5 border border-primary/20 text-fs-xs text-slate-700">
                  <div className="flex items-center gap-1.5 font-bold text-primary mb-0.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    Group Leader Authorization Rule:
                  </div>
                  For group projects, only the Group Leader can confirm submissions. Upon submission, acknowledgment propagates to all teammates!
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
                To submit group assignments, students must collaborate in teams. Form a new team or ask a classmate to add you.
              </p>
              <Button onClick={onOpenCreateGroupModal}>
                <Users className="w-4 h-4" />
                Form a Group Now
              </Button>
            </Card>
          )}
        </div>
      )}

      {/* 3. Assignments Section: Individual vs Group, Leader Enforcement */}
      {showAssignmentSection && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-fs-xl font-bold text-slate-900">
                {activeCourse ? `${activeCourse.code} Assignments` : 'All Enrolled Assignments'}
              </h2>
              <p className="text-fs-xs text-slate-500">
                Access OneDrive repository folders and acknowledge your milestones.
              </p>
            </div>
            {activeCourse && (
              <Badge variant="primary" size="sm">
                {displayedAssignments.length} Assignments
              </Badge>
            )}
          </div>

          {displayedAssignments.length === 0 ? (
            <Card className="text-center py-10">
              <FileText className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-fs-sm text-slate-500">
                No assignments found for this view.
              </p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayedAssignments.map((asg) => {
                const sub = submissionsMap.get(asg.id);

                return (
                  <AssignmentCard
                    key={asg.id}
                    assignment={asg}
                    submission={sub}
                    currentUser={currentUser}
                    userGroup={userGroup}
                    onOpenOneDrive={handleOpenOneDrive}
                    onSubmitPrompt={handleOpenSubmissionModal}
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
        description="Two-Step Verification & Group Leader Authorization"
      >
        {activePromptAssignment && (
          <div className="space-y-5">
            {submissionSuccessNotice ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.2 }}
                className="p-6 text-center space-y-3"
              >
                <div className="w-14 h-14 rounded-full bg-success/10 text-success mx-auto flex items-center justify-center">
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.2 }}
                  >
                    <CheckCircle2 className="w-8 h-8" />
                  </motion.span>
                </div>
                <h4 className="text-fs-lg font-bold text-slate-900">
                  Submission Successfully Acknowledged!
                </h4>
                <p className="text-fs-xs text-slate-500">
                  Status updated across all team members and synced with the professor.
                </p>
              </motion.div>
            ) : (
              <>
                <div className="p-4 rounded-xl bg-slate-50 border border-border">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <Badge
                      variant={activePromptAssignment.submissionType === 'group' ? 'secondary' : 'neutral'}
                      size="sm"
                    >
                      {activePromptAssignment.submissionType === 'group' ? 'Group Assignment' : 'Individual Assignment'}
                    </Badge>
                    {activePromptAssignment.courseCode && (
                      <span className="text-fs-xs font-semibold text-primary">
                        {activePromptAssignment.courseCode}
                      </span>
                    )}
                  </div>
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
                        {activePromptAssignment.submissionType === 'group'
                          ? `"As the designated Group Leader for ${userGroup?.name}, I confirm all required files are uploaded to the OneDrive folder."`
                          : '"I confirm that all required individual deliverables have been uploaded to the OneDrive folder."'}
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
                      placeholder="e.g. Uploaded final PDF report and GitHub commit hash"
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
                    disabled={!hasConfirmedOneDrive || isSubmitting}
                    isLoading={isSubmitting}
                    onClick={handleExecuteTwoStepSubmission}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Confirm & Acknowledge Submission
                  </Button>
                </div>
              </>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};
