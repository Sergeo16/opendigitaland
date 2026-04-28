'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { Gem, LogIn } from 'lucide-react';
import { toast } from 'react-toastify';
import { useLanguage } from '@/context/LanguageProvider';

const loginSchema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(1, 'Mot de passe requis'),
});

type LoginData = z.infer<typeof loginSchema>;

export default function LoginForm() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const { t } = useLanguage();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginData) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || t('admin.login.error'));
      }

      toast.success(t('admin.login.success'));
      router.push('/ss91');
      router.refresh();
    } catch (error: any) {
      toast.error(error.message || t('admin.login.error'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card bg-base-100 shadow-2xl w-full max-w-md"
    >
      <div className="card-body">
        <div className="text-center mb-6">
          <Gem className="w-12 h-12 text-primary mx-auto mb-4" />
          <h1 className="text-3xl font-bold mb-2">{t('admin.login.title')}</h1>
          <p className="text-base-content/70">{t('admin.login.subtitle')}</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="form-control">
            <label className="label">
              <span className="label-text">{t('admin.login.email')}</span>
            </label>
            <input
              type="email"
              {...register('email')}
              className={`input input-bordered ${errors.email ? 'input-error' : ''}`}
              placeholder={t('admin.login.emailPlaceholder')}
            />
            {errors.email && (
              <label className="label">
                <span className="label-text-alt text-error">{errors.email.message}</span>
              </label>
            )}
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text">{t('admin.login.password')}</span>
            </label>
            <input
              type="password"
              {...register('password')}
              className={`input input-bordered ${errors.password ? 'input-error' : ''}`}
              placeholder={t('admin.login.passwordPlaceholder')}
            />
            {errors.password && (
              <label className="label">
                <span className="label-text-alt text-error">{errors.password.message}</span>
              </label>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary w-full"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <span className="loading loading-spinner"></span>
                {t('admin.login.loggingIn')}
              </>
            ) : (
              <>
                <LogIn className="w-5 h-5 mr-2" />
                {t('admin.login.login')}
              </>
            )}
          </button>
        </form>
      </div>
    </motion.div>
  );
}

