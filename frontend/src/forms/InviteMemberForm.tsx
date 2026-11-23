import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { inviteMemberSchema, InviteMemberFormData } from '../schemas/group.schema';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { UserPlus } from 'lucide-react';

export interface InviteMemberFormProps {
  groupName: string;
  onSubmit: (data: InviteMemberFormData) => Promise<void>;
  onCancel?: () => void;
  isLoading?: boolean;
}

export const InviteMemberForm: React.FC<InviteMemberFormProps> = ({
  groupName,
  onSubmit,
  onCancel,
  isLoading,
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<InviteMemberFormData>({
    resolver: zodResolver(inviteMemberSchema),
    defaultValues: {
      studentIdentifier: '',
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div className="p-3 bg-secondary/5 rounded-lg border border-secondary/20 text-fs-xs text-slate-700">
        Adding member to group: <strong className="text-secondary">{groupName}</strong>
      </div>

      <Input
        label="Student Email or Student ID"
        placeholder="e.g. rohan@joineazy.edu or STU-2026-003"
        helperText="Enter the student's registered college email address or student identifier."
        error={errors.studentIdentifier?.message}
        {...register('studentIdentifier')}
      />

      <div className="flex items-center justify-end gap-2 pt-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
            Cancel
          </Button>
        )}
        <Button type="submit" isLoading={isLoading}>
          <UserPlus className="w-4 h-4" />
          Add to Group
        </Button>
      </div>
    </form>
  );
};
