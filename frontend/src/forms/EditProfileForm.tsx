import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { editProfileSchema, EditProfileFormData } from '../schemas/auth.schema';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { UserCheck } from 'lucide-react';

export interface EditProfileFormProps {
  currentName: string;
  role: 'student' | 'professor' | 'admin';
  onSubmit: (data: EditProfileFormData) => Promise<void>;
  onCancel?: () => void;
  isLoading?: boolean;
}

export const EditProfileForm: React.FC<EditProfileFormProps> = ({
  currentName,
  role,
  onSubmit,
  onCancel,
  isLoading,
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EditProfileFormData>({
    resolver: zodResolver(editProfileSchema),
    defaultValues: {
      name: currentName,
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <Input
        label={role === 'admin' || role === 'professor' ? 'Faculty / Professor Name' : 'Student Full Name'}
        placeholder="Enter your full name"
        helperText="This name will appear on all course assignments, group rosters, and submission records."
        error={errors.name?.message}
        {...register('name')}
      />

      <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
            Cancel
          </Button>
        )}
        <Button type="submit" isLoading={isLoading}>
          <UserCheck className="w-4 h-4" />
          Save Name
        </Button>
      </div>
    </form>
  );
};
