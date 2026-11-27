import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createStudentSchema, CreateStudentFormData } from '../schemas/auth.schema';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { UserPlus } from 'lucide-react';

export interface CreateStudentFormProps {
  onSubmit: (data: CreateStudentFormData) => Promise<void>;
  onCancel?: () => void;
  isLoading?: boolean;
}

export const CreateStudentForm: React.FC<CreateStudentFormProps> = ({
  onSubmit,
  onCancel,
  isLoading,
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateStudentFormData>({
    resolver: zodResolver(createStudentSchema),
    defaultValues: {
      name: '',
      email: '',
      studentId: '',
      department: 'Computer Science & Engineering',
      password: 'password123',
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <Input
        label="Student Full Name"
        placeholder="e.g. Ananya Patel"
        error={errors.name?.message}
        {...register('name')}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="College Email"
          type="email"
          placeholder="e.g. student.ananya@gmail.com"
          error={errors.email?.message}
          {...register('email')}
        />

        <Input
          label="Student ID"
          placeholder="e.g. STU-2026-002"
          error={errors.studentId?.message}
          {...register('studentId')}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Academic Department"
          placeholder="e.g. Information Technology"
          error={errors.department?.message}
          {...register('department')}
        />

        <Input
          label="Initial Temporary Password"
          type="text"
          placeholder="password123"
          helperText="The student can log in and change this password"
          error={errors.password?.message}
          {...register('password')}
        />
      </div>

      <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
            Cancel
          </Button>
        )}
        <Button type="submit" isLoading={isLoading}>
          <UserPlus className="w-4 h-4" />
          Create Student Account
        </Button>
      </div>
    </form>
  );
};
