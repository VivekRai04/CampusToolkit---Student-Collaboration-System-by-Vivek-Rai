import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, LoginFormData } from '../schemas/auth.schema';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { LogIn, Shield, GraduationCap } from 'lucide-react';

export interface LoginFormProps {
  onSubmit: (data: LoginFormData) => Promise<void>;
  isLoading?: boolean;
}

export const LoginForm: React.FC<LoginFormProps> = ({ onSubmit, isLoading }) => {
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const handleFormSubmit = async (data: LoginFormData) => {
    setFormError(null);
    try {
      await onSubmit(data);
    } catch (err: any) {
      setFormError(err.message || 'Invalid email or password.');
    }
  };

  const fillCredentials = (email: string) => {
    setValue('email', email);
    setValue('password', 'password123');
    setFormError(null);
  };

  return (
    <div className="w-full">
      {formError && (
        <div className="mb-4 p-3 rounded-lg bg-danger/10 border border-danger/30 text-danger text-fs-xs font-semibold">
          {formError}
        </div>
      )}

      <form onSubmit={handleSubmit(handleFormSubmit)} className="flex flex-col gap-4">
        <Input
          label="College Academic Email"
          placeholder="e.g. prof.sharma@joineazy.edu"
          type="email"
          error={errors.email?.message}
          {...register('email')}
        />

        <Input
          label="Password"
          type="password"
          placeholder="••••••••"
          error={errors.password?.message}
          {...register('password')}
        />

        <Button type="submit" isLoading={isLoading} className="w-full mt-2" size="lg">
          <LogIn className="w-4 h-4" />
          Sign In
        </Button>
      </form>

      {/* Preset account helper pills */}
      <div className="mt-6 pt-5 border-t border-border">
        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2.5 text-center">
          Available Authorized Accounts
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-fs-xs">
          <button
            type="button"
            onClick={() => fillCredentials('prof.sharma@joineazy.edu')}
            className="p-3 rounded-xl border border-border bg-slate-50/70 hover:bg-slate-100/80 text-left transition-colors flex items-center gap-2.5 cursor-pointer"
          >
            <div className="p-2 rounded-lg bg-primary/10 text-primary shrink-0">
              <Shield className="w-4 h-4" />
            </div>
            <div className="overflow-hidden">
              <p className="font-bold text-slate-800 truncate">Prof. Sharma</p>
              <p className="text-[11px] text-slate-500">Administrator</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => fillCredentials('vivek@joineazy.edu')}
            className="p-3 rounded-xl border border-border bg-slate-50/70 hover:bg-slate-100/80 text-left transition-colors flex items-center gap-2.5 cursor-pointer"
          >
            <div className="p-2 rounded-lg bg-secondary/10 text-secondary shrink-0">
              <GraduationCap className="w-4 h-4" />
            </div>
            <div className="overflow-hidden">
              <p className="font-bold text-slate-800 truncate">Vivek Sharma</p>
              <p className="text-[11px] text-slate-500">Student (STU-2026-001)</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};
