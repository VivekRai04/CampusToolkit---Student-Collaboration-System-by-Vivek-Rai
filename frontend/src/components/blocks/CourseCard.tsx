import React from 'react';
import { Course } from '../../data/mockCourses';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Progress } from '../ui/Progress';
import {
  BookOpen,
  Users,
  FileCheck2,
  ArrowRight,
  GraduationCap,
} from 'lucide-react';

export interface CourseCardProps {
  course: Course;
  role: 'student' | 'professor' | 'admin';
  isActive?: boolean;
  onSelectCourse: (course: Course) => void;
}

export const CourseCard: React.FC<CourseCardProps> = ({
  course,
  role,
  isActive = false,
  onSelectCourse,
}) => {
  const isStudent = role === 'student';
  const total = course.totalAssignments ?? course.assignmentsCount ?? course.assignmentCount ?? 0;
  const completed = course.completedAssignments ?? course.completedAssignmentsCount ?? 0;
  const progressPercent = total > 0 ? Math.round((completed / total) * 100) : 0;
  const studentCount = course.enrolledCount ?? course.studentCount ?? 0;
  const taskCount = course.assignmentsCount ?? course.assignmentCount ?? 0;

  return (
    <Card
      hoverable
      className={`flex flex-col justify-between transition-all duration-200 cursor-pointer ${
        isActive ? 'ring-2 ring-primary border-primary shadow-sm' : 'border-border'
      }`}
      onClick={() => onSelectCourse(course)}
    >
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <Badge variant="primary" size="sm">
            <BookOpen className="w-3.5 h-3.5" />
            {course.code}
          </Badge>
          {course.professorName && (
            <span className="text-fs-xs text-slate-500 truncate flex items-center gap-1">
              <GraduationCap className="w-3.5 h-3.5 text-slate-400" />
              {course.professorName}
            </span>
          )}
        </div>

        <h3 className="text-fs-base font-bold text-slate-900 line-clamp-1 mb-1.5">
          {course.title}
        </h3>

        <p className="text-fs-xs text-slate-500 line-clamp-2 mb-4">
          {course.description || 'No course overview provided.'}
        </p>

        {isStudent ? (
          <div className="space-y-1.5 pt-2 border-t border-border">
            <div className="flex items-center justify-between text-fs-xs text-slate-600 font-medium">
              <span>Course Progress</span>
              <span>
                {completed} / {total} Completed
              </span>
            </div>
            <Progress
              value={progressPercent}
              color={progressPercent === 100 ? 'success' : 'primary'}
              showPercent={false}
            />
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border">
            <div className="flex items-center gap-1.5 text-fs-xs text-slate-600 bg-muted/60 p-2 rounded-lg">
              <Users className="w-3.5 h-3.5 text-secondary" />
              <span>
                <strong>{studentCount}</strong> Enrolled
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-fs-xs text-slate-600 bg-muted/60 p-2 rounded-lg">
              <FileCheck2 className="w-3.5 h-3.5 text-primary" />
              <span>
                <strong>{taskCount}</strong> Tasks
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="pt-4 mt-3 border-t border-border flex items-center justify-between">
        <span className="text-fs-xs font-semibold text-primary flex items-center gap-1 group">
          {isStudent ? 'Open Course Portal' : 'Manage Course'}
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </span>
        <Button
          size="sm"
          variant={isActive ? 'primary' : 'outline'}
          onClick={(e) => {
            e.stopPropagation();
            onSelectCourse(course);
          }}
        >
          {isActive ? 'Active' : 'Select'}
        </Button>
      </div>
    </Card>
  );
};
