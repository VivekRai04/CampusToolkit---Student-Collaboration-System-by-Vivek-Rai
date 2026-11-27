import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createAssignmentSchema, CreateAssignmentFormData } from '../schemas/assignment.schema';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Course } from '../data/mockCourses';
import { Group } from '../data/mockGroups';
import { PlusCircle, Users, User } from 'lucide-react';

export interface CreateAssignmentFormProps {
  courses: Course[];
  groups: Group[];
  defaultCourseId?: string;
  onSubmit: (data: CreateAssignmentFormData) => Promise<void>;
  onCancel?: () => void;
  isLoading?: boolean;
}

export const CreateAssignmentForm: React.FC<CreateAssignmentFormProps> = ({
  courses,
  groups,
  defaultCourseId,
  onSubmit,
  onCancel,
  isLoading,
}) => {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<CreateAssignmentFormData>({
    resolver: zodResolver(createAssignmentSchema),
    defaultValues: {
      courseId: defaultCourseId || (courses.length > 0 ? courses[0].id : ''),
      title: '',
      description: '',
      dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
      submissionType: 'group',
      oneDriveUrl: '',
      assignedTo: 'all',
    },
  });

  const selectedSubmissionType = watch('submissionType');

  const handleFormSubmit = async (data: CreateAssignmentFormData) => {
    const isoDueDate = !isNaN(Date.parse(data.dueDate))
      ? new Date(data.dueDate).toISOString()
      : data.dueDate;
    await onSubmit({
      ...data,
      dueDate: isoDueDate,
    });
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="flex flex-col gap-4">
      {/* Course Selection */}
      <div className="flex flex-col gap-1 w-full">
        <label className="text-fs-xs font-semibold text-slate-700">Course / Subject</label>
        <select
          className="w-full px-3.5 py-2 rounded-lg text-fs-sm bg-surface border border-border focus:border-primary ring-1 ring-primary/20 outline-none transition-colors cursor-pointer"
          {...register('courseId')}
        >
          {courses.length === 0 ? (
            <option value="">No courses created yet</option>
          ) : (
            courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} - {c.title}
              </option>
            ))
          )}
        </select>
        {errors.courseId && (
          <span className="text-fs-xs text-danger">{errors.courseId.message}</span>
        )}
      </div>

      <Input
        label="Assignment Title"
        placeholder="e.g. Milestone 3: CI/CD Pipeline & Integration Tests"
        error={errors.title?.message}
        {...register('title')}
      />

      <div className="flex flex-col gap-1 w-full">
        <label className="text-fs-xs font-semibold text-slate-700">Description & Instructions</label>
        <textarea
          rows={3}
          placeholder="Detailed submission guidelines and acceptance criteria..."
          className="w-full px-3.5 py-2 rounded-lg text-fs-sm bg-surface border border-border focus:border-primary ring-1 ring-primary/20 outline-none transition-colors"
          {...register('description')}
        />
        {errors.description && (
          <span className="text-fs-xs text-danger">{errors.description.message}</span>
        )}
      </div>

      {/* Submission Type & Due Date */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Submission Deadline"
          type="datetime-local"
          error={errors.dueDate?.message}
          {...register('dueDate')}
        />

        <div className="flex flex-col gap-1 w-full">
          <label className="text-fs-xs font-semibold text-slate-700">Submission Mode</label>
          <div className="grid grid-cols-2 gap-2 mt-0.5">
            <label className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer text-fs-xs font-semibold transition-colors ${
              selectedSubmissionType === 'group'
                ? 'border-primary bg-primary/5 text-primary'
                : 'border-border bg-surface text-slate-600'
            }`}>
              <input
                type="radio"
                value="group"
                className="sr-only"
                {...register('submissionType')}
              />
              <Users className="w-4 h-4 shrink-0" />
              <span>Group</span>
            </label>
            <label className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer text-fs-xs font-semibold transition-colors ${
              selectedSubmissionType === 'individual'
                ? 'border-primary bg-primary/5 text-primary'
                : 'border-border bg-surface text-slate-600'
            }`}>
              <input
                type="radio"
                value="individual"
                className="sr-only"
                {...register('submissionType')}
              />
              <User className="w-4 h-4 shrink-0" />
              <span>Individual</span>
            </label>
          </div>
          {errors.submissionType && (
            <span className="text-fs-xs text-danger">{errors.submissionType.message}</span>
          )}
        </div>
      </div>

      <Input
        label="OneDrive Submission Link"
        type="url"
        placeholder="https://onedrive.live.com/..."
        helperText="Students will click this link to access the designated upload repository"
        error={errors.oneDriveUrl?.message}
        {...register('oneDriveUrl')}
      />

      <div className="flex items-center justify-end gap-3 pt-4 border-t border-border mt-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
            Cancel
          </Button>
        )}
        <Button type="submit" variant="primary" disabled={isLoading}>
          <PlusCircle className="w-4 h-4" />
          {isLoading ? 'Creating Milestone...' : 'Publish Assignment'}
        </Button>
      </div>
    </form>
  );
};
