import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, LoginFormData } from '../schemas/auth.schema';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { User } from '../data/mockUsers';
import { api } from '../utils/api';
import { LogIn, Shield, GraduationCap } from 'lucide-react';

export interface LoginFormProps {
  onSubmit: (data: LoginFormData) => Promise<void>;
  isLoading?: boolean;
}

export const LoginForm: React.FC<LoginFormProps> = ({ onSubmit, isLoading }) => {
  const [formError, setFormError] = useState<string | null>(null);
  const [availableAccounts, setAvailableAccounts] = useState<User[]>([]);

  // Dynamically load real accounts directly from PostgreSQL via API
  useEffect(() => {
    async function loadAccounts() {
      try {
        const accounts = await api.getAvailableAccounts();
        setAvailableAccounts(accounts);
      } catch (e) {
        console.warn('Could not load accounts list:', e);
      }
    }
    loadAccounts();
  }, []);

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

  const fillCredentials = (user: User) => {
    setValue('email', user.email);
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

      {/* Preset account helper pills from PostgreSQL */}
      {availableAccounts.length > 0 && (
        <div className="mt-6 pt-5 border-t border-border">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2.5 text-center">
            Registered PostgreSQL Accounts (Click to Fill)
          </p>
          <div className="flex flex-col gap-2 text-fs-xs">
            {availableAccounts.map((u) => {
              const isAdmin = u.role === 'admin';
              return (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => fillCredentials(u)}
                  className="p-3 rounded-xl border border-border bg-slate-50/70 hover:bg-slate-100/90 text-left transition-colors flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    <div
                      className={`p-2 rounded-lg shrink-0 ${
                        isAdmin
                          ? 'bg-primary/10 text-primary'
                          : 'bg-secondary/10 text-secondary'
                      }`}
                    >
                      {isAdmin ? <Shield className="w-4 h-4" /> : <GraduationCap className="w-4 h-4" />}
                    </div>
                    <div className="overflow-hidden">
                      <p className="font-bold text-slate-800 truncate">{u.name}</p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {u.email} {u.studentId && `• ${u.studentId}`}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full shrink-0 ${
                      isAdmin
                        ? 'bg-primary/10 text-primary'
                        : 'bg-secondary/10 text-secondary'
                    }`}
                  >
                    {isAdmin ? 'Admin' : 'Student'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
