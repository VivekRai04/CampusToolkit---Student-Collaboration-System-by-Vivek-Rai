import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createCourseSchema, CreateCourseFormData } from '../schemas/course.schema';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { BookPlus } from 'lucide-react';

export interface CreateCourseFormProps {
  onSubmit: (data: CreateCourseFormData) => Promise<void>;
  onCancel?: () => void;
  isLoading?: boolean;
}

export const CreateCourseForm: React.FC<CreateCourseFormProps> = ({
  onSubmit,
  onCancel,
  isLoading,
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateCourseFormData>({
    resolver: zodResolver(createCourseSchema),
    defaultValues: {
      code: '',
      title: '',
      description: '',
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <Input
        label="Course Code"
        placeholder="e.g. CS101, IT502"
        helperText="Unique uppercase identifier for this course"
        error={errors.code?.message}
        {...register('code')}
      />

      <Input
        label="Course Title"
        placeholder="e.g. Distributed Systems & Cloud Computing"
        error={errors.title?.message}
        {...register('title')}
      />

      <div className="flex flex-col gap-1 w-full">
        <label className="text-fs-xs font-semibold text-slate-700">Course Description</label>
        <textarea
          rows={3}
          placeholder="Summary of course milestones, objectives, and syllabus..."
          className="w-full px-3.5 py-2 rounded-lg text-fs-sm bg-surface border border-border focus:border-primary ring-1 ring-primary/20 outline-none transition-colors"
          {...register('description')}
        />
        {errors.description && (
          <span className="text-fs-xs text-danger">{errors.description.message}</span>
        )}
      </div>

      <div className="flex items-center justify-end gap-3 pt-4 border-t border-border mt-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
            Cancel
          </Button>
        )}
        <Button type="submit" variant="primary" disabled={isLoading}>
          <BookPlus className="w-4 h-4" />
          {isLoading ? 'Creating Course...' : 'Create Course'}
        </Button>
      </div>
    </form>
  );
};
