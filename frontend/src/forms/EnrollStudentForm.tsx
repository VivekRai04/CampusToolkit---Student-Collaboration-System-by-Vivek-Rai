import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { enrollStudentSchema, EnrollStudentFormData } from '../schemas/course.schema';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { UserPlus } from 'lucide-react';
import { Course } from '../data/mockCourses';

export interface EnrollStudentFormProps {
  course: Course;
  onSubmit: (data: EnrollStudentFormData) => Promise<void>;
  onCancel?: () => void;
  isLoading?: boolean;
}

export const EnrollStudentForm: React.FC<EnrollStudentFormProps> = ({
  course,
  onSubmit,
  onCancel,
  isLoading,
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EnrollStudentFormData>({
    resolver: zodResolver(enrollStudentSchema),
    defaultValues: {
      studentIdentifier: '',
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div className="p-3 rounded-lg bg-primary/10 border border-primary/20 text-fs-xs text-slate-700">
        Enrolling student into <strong>{course.code} - {course.title}</strong>
      </div>

      <Input
        label="Student Email or Student ID"
        placeholder="e.g. student.vivek@gmail.com or STU-2026-001"
        helperText="Enter the registered email or student ID of the student"
        error={errors.studentIdentifier?.message}
        {...register('studentIdentifier')}
      />

      <div className="flex items-center justify-end gap-3 pt-4 border-t border-border mt-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
            Cancel
          </Button>
        )}
        <Button type="submit" variant="primary" disabled={isLoading}>
          <UserPlus className="w-4 h-4" />
          {isLoading ? 'Enrolling...' : 'Enroll Student'}
        </Button>
      </div>
    </form>
  );
};
