import React, { useState, useMemo, useEffect } from 'react';
import { Group } from '../../data/mockGroups';
import { Assignment, Submission } from '../../data/mockAssignments';
import { User } from '../../data/mockUsers';
import { Course } from '../../data/mockCourses';
import { KpiCard } from '../blocks/KpiCard';
import { GroupCard } from '../blocks/GroupCard';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { StatusBadge } from '../blocks/StatusBadge';
import {
  FileText,
  Users,
  CheckCircle2,
  Clock,
  PlusCircle,
  ExternalLink,
  Calendar,
  Layers,
  UserPlus,
  GraduationCap,
  Trash2,
  BookOpen,
  BookPlus,
  UserCheck,
} from 'lucide-react';
import { formatDate, formatRelativeDays } from '../../utils/formatDate';

export interface AdminDashboardSectionProps {
  courses: Course[];
  groups: Group[];
  assignments: Assignment[];
  submissions: Submission[];
  allUsers: User[];
  onOpenCreateCourseModal: () => void;
  onOpenEnrollStudentModal: (course: Course) => void;
  onOpenCreateAssignmentModal: () => void;
  onOpenInviteMemberModal: (group: Group) => void;
  onOpenCreateStudentModal: () => void;
  onDeleteAssignment?: (id: string, title: string) => Promise<void> | void;
  onDeleteCourse?: (id: string, title: string) => Promise<void> | void;
  filterTab?: 'all' | 'dashboard' | 'courses' | 'groups' | 'assignments' | 'analytics' | 'students';
}

export const AdminDashboardSection: React.FC<AdminDashboardSectionProps> = ({
  courses,
  groups,
  assignments,
  submissions,
  allUsers,
  onOpenCreateCourseModal,
  onOpenEnrollStudentModal,
  onOpenCreateAssignmentModal,
  onOpenInviteMemberModal,
  onOpenCreateStudentModal,
  onDeleteAssignment,
  onDeleteCourse,
  filterTab = 'all',
}) => {
  const [selectedCourseFilter, setSelectedCourseFilter] = useState<string>('all');
  const students = allUsers.filter((u) => u.role === 'student');

  // Filter out any assignments whose course was deleted or does not exist in courses
  const validCourseIds = useMemo(() => new Set(courses.map((c) => c.id)), [courses]);

  useEffect(() => {
    if (selectedCourseFilter !== 'all' && !validCourseIds.has(selectedCourseFilter)) {
      setSelectedCourseFilter('all');
    }
  }, [validCourseIds, selectedCourseFilter]);

  const validAssignments = useMemo(
    () => assignments.filter((a) => validCourseIds.has(a.courseId)),
    [assignments, validCourseIds]
  );

  // Calculations for KPIs
  const totalAssignments = validAssignments.length;
  const totalGroups = groups.length;
  const totalSubmissions = submissions.length;

  const totalExpectedSubmissions = validAssignments.reduce((acc, asg) => {
    if (asg.submissionType === 'individual') {
      return acc + students.length;
    }
    return acc + (totalGroups > 0 ? totalGroups : 1);
  }, 0);

  const completionRate =
    totalExpectedSubmissions > 0
      ? Math.round((totalSubmissions / totalExpectedSubmissions) * 100)
      : 0;

  const showKpis = filterTab === 'all' || filterTab === 'dashboard';
  const showCourses = filterTab === 'all' || filterTab === 'dashboard' || filterTab === 'courses';
  const showAssignments = filterTab === 'all' || filterTab === 'assignments';
  const showGroups = filterTab === 'all' || filterTab === 'groups';
  const showMatrix = filterTab === 'all' || filterTab === 'analytics';
  const showStudents = filterTab === 'all' || filterTab === 'students';

  // Filtered assignments
  const displayedAssignments = useMemo(() => {
    if (selectedCourseFilter === 'all') {
      return validAssignments;
    }
    return validAssignments.filter((a) => a.courseId === selectedCourseFilter);
  }, [validAssignments, selectedCourseFilter]);

  return (
    <div className="space-y-8">
      {/* KPI Cards Row */}
      {showKpis && (
        <div>
          <div className="mb-4">
            <h2 className="text-fs-xl font-bold text-slate-900">Professor Administration Overview</h2>
            <p className="text-fs-xs text-slate-500">
              Live monitoring of courses, assignments, student enrollment, and OneDrive verifications.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard
              title="Active Courses"
              value={courses.length}
              subtext="Academic curriculum"
              variant="primary"
              icon={<BookOpen className="w-6 h-6" />}
            />
            <KpiCard
              title="Total Assignments"
              value={totalAssignments}
              subtext="Course milestones"
              variant="secondary"
              icon={<FileText className="w-6 h-6" />}
            />
            <KpiCard
              title="Active Groups"
              value={totalGroups}
              subtext={`${students.length} students enrolled`}
              variant="warning"
              icon={<Users className="w-6 h-6" />}
            />
            <KpiCard
              title="Verified Submissions"
              value={totalSubmissions}
              subtext={`${completionRate}% overall progress`}
              variant="success"
              icon={<CheckCircle2 className="w-6 h-6" />}
            />
          </div>
        </div>
      )}

      {/* Courses Section: Responsive Grid (grid-cols-1 md:grid-cols-2 lg:grid-cols-3) with Analytics Badges */}
      {showCourses && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-fs-xl font-bold text-slate-900">Managed Courses</h2>
              <p className="text-fs-xs text-slate-500">
                Course cohorts, student enrollment rosters, and milestone analytics.
              </p>
            </div>
            <Button size="sm" onClick={onOpenCreateCourseModal}>
              <BookPlus className="w-4 h-4" />
              Create Course
            </Button>
          </div>

          {courses.length === 0 ? (
            <Card className="text-center py-10 border-dashed border-2 border-slate-300">
              <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <h3 className="text-fs-base font-bold text-slate-800">No Courses Created Yet</h3>
              <p className="text-fs-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
                Create your first course to begin publishing assignments and enrolling students.
              </p>
              <Button onClick={onOpenCreateCourseModal}>
                <BookPlus className="w-4 h-4" />
                Create Course
              </Button>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.map((course) => {
                const enrolledCount = course.enrolledCount ?? course.studentCount ?? 0;
                const asgCount = course.assignmentsCount ?? course.assignmentCount ?? 0;
                // Calculate submissions for this course
                const courseAsgIds = new Set(
                  assignments.filter((a) => a.courseId === course.id).map((a) => a.id)
                );
                const submittedCount = submissions.filter((s) =>
                  courseAsgIds.has(s.assignmentId)
                ).length;
                const expectedCount = asgCount * (groups.length > 0 ? groups.length : 1);
                const pendingCount = Math.max(0, expectedCount - submittedCount);

                return (
                  <Card key={course.id} className="flex flex-col justify-between border-border bg-surface">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <Badge variant="primary" size="sm">
                          <BookOpen className="w-3.5 h-3.5" />
                          {course.code}
                        </Badge>
                        <span className="text-fs-xs text-slate-400 font-mono">
                          {asgCount} {asgCount === 1 ? 'task' : 'tasks'}
                        </span>
                      </div>

                      <h3 className="text-fs-base font-bold text-slate-900 line-clamp-1 mb-1">
                        {course.title}
                      </h3>

                      <p className="text-fs-xs text-slate-500 line-clamp-2 mb-4">
                        {course.description || 'No course overview provided.'}
                      </p>

                      {/* Analytics Badges (Total Enrolled, Submitted Count, Pending Count) */}
                      <div className="flex flex-wrap gap-2 pt-3 border-t border-border">
                        <Badge variant="secondary" size="sm">
                          <Users className="w-3.5 h-3.5" />
                          {enrolledCount} Enrolled
                        </Badge>
                        <Badge variant="success" size="sm">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {submittedCount} Submitted
                        </Badge>
                        <Badge variant="warning" size="sm">
                          <Clock className="w-3.5 h-3.5" />
                          {pendingCount} Pending
                        </Badge>
                      </div>
                    </div>

                    <div className="pt-3 mt-4 border-t border-border flex items-center justify-between gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onOpenEnrollStudentModal(course)}
                        className="text-fs-xs h-8"
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        Enroll Student
                      </Button>

                      {onDeleteCourse && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => onDeleteCourse(course.id, course.title)}
                          className="text-danger hover:bg-danger/10 text-fs-xs h-8 px-2"
                          title="Delete Course"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Student Directory Section (Admin-only creation) */}
      {showStudents && (
        <Card className="border-border">
          <div className="flex items-center justify-between pb-4 border-b border-border">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-secondary/10 text-secondary">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-fs-base font-bold text-slate-900">
                  Enrolled Students Directory
                </h3>
                <p className="text-fs-xs text-slate-500">
                  Professors can register new students and enroll them across active courses.
                </p>
              </div>
            </div>
            <Button size="sm" onClick={onOpenCreateStudentModal}>
              <UserPlus className="w-4 h-4" />
              Register New Student
            </Button>
          </div>

          <div className="overflow-x-auto mt-4">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border text-fs-xs font-bold text-slate-500 uppercase tracking-wider bg-slate-50/50">
                  <th className="py-3 px-4">Student Name</th>
                  <th className="py-3 px-4">Student ID</th>
                  <th className="py-3 px-4">College Email</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">Group Assignment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-fs-xs">
                {students.map((stu) => {
                  const assignedGroup = groups.find((g) =>
                    g.members.some((m) => m.userId === stu.id)
                  );
                  return (
                    <tr key={stu.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 font-semibold text-slate-900">
                        {stu.name}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-700">
                        {stu.studentId || '—'}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        {stu.email}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500">
                        {stu.department}
                      </td>
                      <td className="py-3.5 px-4">
                        {assignedGroup ? (
                          <Badge variant="secondary" size="sm">
                            {assignedGroup.name}
                          </Badge>
                        ) : (
                          <Badge variant="neutral" size="sm">
                            Unassigned
                          </Badge>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Submission Tracking Matrix */}
      {showMatrix && (
        <Card className="border-border">
          <div className="flex items-center justify-between pb-4 border-b border-border">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-fs-base font-bold text-slate-900">
                  Relational Submission Tracking Matrix
                </h3>
                <p className="text-fs-xs text-slate-500">
                  Real-time status of group deliverables and individual milestone acknowledgments.
                </p>
              </div>
            </div>
            <Badge variant="primary">{submissions.length} confirmed</Badge>
          </div>

          <div className="overflow-x-auto mt-4">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border text-fs-xs font-bold text-slate-500 uppercase tracking-wider bg-slate-50/50">
                  <th className="py-3 px-4">Course</th>
                  <th className="py-3 px-4">Entity (Group / Student)</th>
                  <th className="py-3 px-4">Assignment</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Confirmed At</th>
                  <th className="py-3 px-4 text-right">OneDrive Link</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-fs-xs">
                {validAssignments.flatMap((asg) => {
                  const course = courses.find((c) => c.id === asg.courseId);
                  const isGroup = asg.submissionType === 'group';

                  if (isGroup) {
                    return groups.map((group) => {
                      const sub = submissions.find(
                        (s) => s.groupId === group.id && s.assignmentId === asg.id
                      );
                      const relative = formatRelativeDays(asg.dueDate);
                      const isAcknowledged = sub?.status === 'acknowledged';
                      const isSubmitted = sub?.status === 'submitted' || isAcknowledged;
                      const status = isAcknowledged
                        ? 'acknowledged'
                        : isSubmitted
                        ? 'submitted'
                        : relative.isOverdue
                        ? 'overdue'
                        : 'pending';

                      return (
                        <tr key={`${group.id}_${asg.id}`} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-3.5 px-4 font-semibold text-primary">
                            {course?.code || 'CS'}
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-slate-900">
                            {group.name}
                            <span className="block text-[11px] text-slate-400 font-normal">
                              {group.members.length} members
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="font-medium text-slate-800 line-clamp-1">
                              {asg.title}
                            </span>
                            <span className="text-[11px] text-slate-400">
                              Due: {formatDate(asg.dueDate)}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <Badge variant="secondary" size="sm">
                              Group
                            </Badge>
                          </td>
                          <td className="py-3.5 px-4">
                            <StatusBadge status={status} />
                          </td>
                          <td className="py-3.5 px-4 text-slate-500">
                            {sub ? formatDate(sub.confirmedAt) : '—'}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <a
                              href={asg.oneDriveUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-primary hover:underline font-semibold"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              Folder
                            </a>
                          </td>
                        </tr>
                      );
                    });
                  } else {
                    return students.map((stu) => {
                      const sub = submissions.find(
                        (s) => s.studentId === stu.id && s.assignmentId === asg.id
                      );
                      const relative = formatRelativeDays(asg.dueDate);
                      const isAcknowledged = sub?.status === 'acknowledged';
                      const isSubmitted = sub?.status === 'submitted' || isAcknowledged;
                      const status = isAcknowledged
                        ? 'acknowledged'
                        : isSubmitted
                        ? 'submitted'
                        : relative.isOverdue
                        ? 'overdue'
                        : 'pending';

                      return (
                        <tr key={`${stu.id}_${asg.id}`} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-3.5 px-4 font-semibold text-primary">
                            {course?.code || 'CS'}
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-slate-900">
                            {stu.name}
                            <span className="block text-[11px] text-slate-400 font-normal">
                              {stu.studentId || stu.email}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="font-medium text-slate-800 line-clamp-1">
                              {asg.title}
                            </span>
                            <span className="text-[11px] text-slate-400">
                              Due: {formatDate(asg.dueDate)}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <Badge variant="neutral" size="sm">
                              Individual
                            </Badge>
                          </td>
                          <td className="py-3.5 px-4">
                            <StatusBadge status={status} />
                          </td>
                          <td className="py-3.5 px-4 text-slate-500">
                            {sub ? formatDate(sub.confirmedAt) : '—'}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <a
                              href={asg.oneDriveUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-primary hover:underline font-semibold"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              Folder
                            </a>
                          </td>
                        </tr>
                      );
                    });
                  }
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Assignments Management Section */}
      {showAssignments && (
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="text-fs-xl font-bold text-slate-900">Manage Course Assignments</h2>
              <p className="text-fs-xs text-slate-500">
                Created milestones with OneDrive submission repository links.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {courses.length > 0 && (
                <select
                  value={selectedCourseFilter}
                  onChange={(e) => setSelectedCourseFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-lg text-fs-xs bg-surface border border-border focus:border-primary outline-none"
                >
                  <option value="all">All Courses</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code}
                    </option>
                  ))}
                </select>
              )}
              <Button size="sm" onClick={onOpenCreateAssignmentModal}>
                <PlusCircle className="w-4 h-4" />
                Add Assignment
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedAssignments.map((asg) => {
              const asgSubmissions = submissions.filter((s) => s.assignmentId === asg.id);
              const course = courses.find((c) => c.id === asg.courseId);

              return (
                <Card key={asg.id} className="flex flex-col justify-between border-border bg-surface">
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className="text-fs-base font-bold text-slate-900">{asg.title}</h3>
                      <div className="flex items-center gap-1">
                        {course && (
                          <Badge variant="primary" size="sm">
                            {course.code}
                          </Badge>
                        )}
                        <Badge
                          variant={asg.submissionType === 'group' ? 'secondary' : 'neutral'}
                          size="sm"
                        >
                          {asg.submissionType === 'group' ? 'Group' : 'Individual'}
                        </Badge>
                      </div>
                    </div>

                    <p className="text-fs-xs text-slate-600 line-clamp-3 mb-4">
                      {asg.description}
                    </p>

                    <div className="space-y-1.5 text-fs-xs text-slate-500 border-t border-border pt-3">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>Deadline: {formatDate(asg.dueDate)}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-success" />
                        <span>Submissions Confirmed: {asgSubmissions.length}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 mt-4 border-t border-border flex items-center justify-between gap-2">
                    <a
                      href={asg.oneDriveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-fs-xs text-primary font-semibold hover:underline"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Open OneDrive Folder
                    </a>

                    {onDeleteAssignment && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onDeleteAssignment(asg.id, asg.title)}
                        className="text-danger hover:bg-danger/10 text-fs-xs h-7 px-2"
                        title="Delete Assignment"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </Button>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Student Groups Roster Section */}
      {showGroups && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-fs-xl font-bold text-slate-900">Registered Student Groups</h2>
              <p className="text-fs-xs text-slate-500">
                All collaborative teams formed by students across academic tracks.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {groups.map((group) => (
              <GroupCard
                key={group.id}
                group={group}
                canInvite={true}
                onInviteMember={onOpenInviteMemberModal}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
