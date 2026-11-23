import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createAssignmentSchema, CreateAssignmentFormData } from '../schemas/assignment.schema';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Group } from '../data/mockGroups';
import { PlusCircle } from 'lucide-react';

export interface CreateAssignmentFormProps {
  groups: Group[];
  onSubmit: (data: CreateAssignmentFormData) => Promise<void>;
  onCancel?: () => void;
  isLoading?: boolean;
}

export const CreateAssignmentForm: React.FC<CreateAssignmentFormProps> = ({
  groups,
  onSubmit,
  onCancel,
  isLoading,
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateAssignmentFormData>({
    resolver: zodResolver(createAssignmentSchema),
    defaultValues: {
      title: '',
      description: '',
      dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
      oneDriveUrl: 'https://onedrive.live.com/view.aspx?cid=joineazy-submission-folder',
      assignedTo: 'all',
    },
  });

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

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Submission Deadline"
          type="datetime-local"
          error={errors.dueDate?.message}
          {...register('dueDate')}
        />

        <div className="flex flex-col gap-1 w-full">
          <label className="text-fs-xs font-semibold text-slate-700">Assign To</label>
          <select
            className="w-full px-3.5 py-2 rounded-lg text-fs-sm bg-surface border border-border focus:border-primary ring-1 ring-primary/20 outline-none transition-colors cursor-pointer"
            {...register('assignedTo')}
          >
            <option value="all">All Student Groups</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name} ({g.members.length} members)
              </option>
            ))}
          </select>
        </div>
      </div>

      <Input
        label="OneDrive Submission Link"
        type="url"
        placeholder="https://onedrive.live.com/view.aspx?..."
        helperText="Students will click this link to access the shared upload folder"
        error={errors.oneDriveUrl?.message}
        {...register('oneDriveUrl')}
      />

      <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
            Cancel
          </Button>
        )}
        <Button type="submit" isLoading={isLoading}>
          <PlusCircle className="w-4 h-4" />
          Publish Assignment
        </Button>
      </div>
    </form>
  );
};
