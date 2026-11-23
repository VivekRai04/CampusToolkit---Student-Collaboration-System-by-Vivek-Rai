import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createGroupSchema, CreateGroupFormData } from '../schemas/group.schema';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Users } from 'lucide-react';

export interface CreateGroupFormProps {
  onSubmit: (data: CreateGroupFormData) => Promise<void>;
  onCancel?: () => void;
  isLoading?: boolean;
}

export const CreateGroupForm: React.FC<CreateGroupFormProps> = ({
  onSubmit,
  onCancel,
  isLoading,
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateGroupFormData>({
    resolver: zodResolver(createGroupSchema),
    defaultValues: {
      name: '',
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <Input
        label="Group Name"
        placeholder="e.g. Cloud Matrix Innovators"
        helperText="Choose a distinctive name for your assignment team"
        error={errors.name?.message}
        {...register('name')}
      />

      <div className="flex items-center justify-end gap-2 pt-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
            Cancel
          </Button>
        )}
        <Button type="submit" isLoading={isLoading}>
          <Users className="w-4 h-4" />
          Create Group
        </Button>
      </div>
    </form>
  );
};
