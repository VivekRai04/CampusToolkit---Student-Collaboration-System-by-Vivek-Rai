import React from 'react';
import { Group } from '../../data/mockGroups';
import { Assignment, Submission } from '../../data/mockAssignments';
import { User } from '../../data/mockUsers';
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
} from 'lucide-react';
import { formatDate, formatRelativeDays } from '../../utils/formatDate';

export interface AdminDashboardSectionProps {
  groups: Group[];
  assignments: Assignment[];
  submissions: Submission[];
  allUsers: User[];
  onOpenCreateAssignmentModal: () => void;
  onOpenInviteMemberModal: (group: Group) => void;
  onOpenCreateStudentModal: () => void;
  onDeleteAssignment?: (id: string, title: string) => Promise<void> | void;
  filterTab?: 'all' | 'dashboard' | 'groups' | 'assignments' | 'analytics' | 'students';
}

export const AdminDashboardSection: React.FC<AdminDashboardSectionProps> = ({
  groups,
  assignments,
  submissions,
  allUsers,
  onOpenCreateAssignmentModal,
  onOpenInviteMemberModal,
  onOpenCreateStudentModal,
  onDeleteAssignment,
  filterTab = 'all',
}) => {
  const students = allUsers.filter((u) => u.role === 'student');

  // Calculations for KPIs
  const totalAssignments = assignments.length;
  const totalGroups = groups.length;
  const totalSubmissions = submissions.length;

  const totalExpectedSubmissions = assignments.reduce((acc, asg) => {
    if (asg.assignedTo === 'all') return acc + totalGroups;
    return acc + 1;
  }, 0);

  const completionRate =
    totalExpectedSubmissions > 0
      ? Math.round((totalSubmissions / totalExpectedSubmissions) * 100)
      : 0;

  const showKpis = filterTab === 'all' || filterTab === 'dashboard';
  const showAssignments = filterTab === 'all' || filterTab === 'assignments';
  const showGroups = filterTab === 'all' || filterTab === 'groups';
  const showMatrix = filterTab === 'all' || filterTab === 'analytics';
  const showStudents = filterTab === 'all' || filterTab === 'students';

  return (
    <div className="space-y-8">
      {/* KPI Cards Row */}
      {showKpis && (
        <div>
          <div className="mb-4">
            <h2 className="text-fs-xl font-bold text-slate-900">Course Administration Analytics</h2>
            <p className="text-fs-xs text-slate-500">
              Live monitoring of assignments, student enrollment, and OneDrive verifications.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard
              title="Total Assignments"
              value={totalAssignments}
              subtext="Course milestones"
              variant="primary"
              icon={<FileText className="w-6 h-6" />}
            />
            <KpiCard
              title="Active Groups"
              value={totalGroups}
              subtext={`${students.length} students enrolled`}
              variant="secondary"
              icon={<Users className="w-6 h-6" />}
            />
            <KpiCard
              title="Verified Submissions"
              value={totalSubmissions}
              subtext="OneDrive confirmed"
              variant="success"
              icon={<CheckCircle2 className="w-6 h-6" />}
            />
            <KpiCard
              title="Overall Completion"
              value={`${completionRate}%`}
              subtext={`${totalSubmissions} of ${totalExpectedSubmissions} total`}
              variant="warning"
              icon={<Clock className="w-6 h-6" />}
            />
          </div>
        </div>
      )}

      {/* Student Directory Section (Admin-only creation) */}
      {showStudents && (
        <Card className="border-slate-200">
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
                  Only Administrators have permission to create student accounts. Students can log in and change their password.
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
        <Card className="border-slate-200">
          <div className="flex items-center justify-between pb-4 border-b border-border">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-fs-base font-bold text-slate-900">
                  Group Submission Tracking Matrix
                </h3>
                <p className="text-fs-xs text-slate-500">
                  Real-time status of group-wise and milestone-wise deliverables.
                </p>
              </div>
            </div>
            <Badge variant="primary">{submissions.length} confirmed</Badge>
          </div>

          <div className="overflow-x-auto mt-4">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border text-fs-xs font-bold text-slate-500 uppercase tracking-wider bg-slate-50/50">
                  <th className="py-3 px-4">Group Name</th>
                  <th className="py-3 px-4">Assignment</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Confirmed By</th>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4 text-right">OneDrive Link</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-fs-xs">
                {groups.flatMap((group) => {
                  return assignments
                    .filter(
                      (asg) => asg.assignedTo === 'all' || asg.assignedTo === group.id
                    )
                    .map((asg) => {
                      const sub = submissions.find(
                        (s) => s.groupId === group.id && s.assignmentId === asg.id
                      );
                      const relative = formatRelativeDays(asg.dueDate);
                      const isSubmitted = Boolean(sub);
                      const status = isSubmitted
                        ? 'submitted'
                        : relative.isOverdue
                        ? 'overdue'
                        : 'pending';

                      return (
                        <tr key={`${group.id}_${asg.id}`} className="hover:bg-slate-50/80 transition-colors">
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
                            <StatusBadge status={status} />
                          </td>
                          <td className="py-3.5 px-4">
                            {sub ? (
                              <span className="font-medium text-slate-800">
                                {sub.submittedByName}
                              </span>
                            ) : (
                              <span className="text-slate-400 italic">Not yet submitted</span>
                            )}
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
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Assignments Management Section */}
      {showAssignments && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-fs-xl font-bold text-slate-900">Manage Course Assignments</h2>
              <p className="text-fs-xs text-slate-500">
                Created milestones with OneDrive submission repository links.
              </p>
            </div>
            <Button size="sm" onClick={onOpenCreateAssignmentModal}>
              <PlusCircle className="w-4 h-4" />
              Add Assignment
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {assignments.map((asg) => {
              const targetGroup = groups.find((g) => g.id === asg.assignedTo);
              const asgSubmissions = submissions.filter((s) => s.assignmentId === asg.id);

              return (
                <Card key={asg.id} className="flex flex-col justify-between border-slate-200">
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className="text-fs-base font-bold text-slate-900">{asg.title}</h3>
                      <Badge variant="neutral" size="sm">
                        {asg.assignedTo === 'all' ? 'All Groups' : targetGroup?.name || 'Targeted'}
                      </Badge>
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
