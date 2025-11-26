import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

interface LoginForm {
  email: string;
  password: string;
}

export const Login: React.FC = () => {
  const { register, handleSubmit, formState: { errors }, watch } = useForm<LoginForm>();
  const { login, isLoading, error, clearError } = useAuthStore();
  const navigate = useNavigate();

  const email = watch('email');
  const password = watch('password');

  useEffect(() => {
    return () => {
      clearError();
    };
  }, [clearError]);

  useEffect(() => {
    if (error) {
      clearError();
    }
  }, [email, password]);

  const onSubmit = async (data: LoginForm, e?: React.BaseSyntheticEvent) => {
    e?.preventDefault();

    try {
      await login(data.email, data.password);
      navigate('/rooms');
    } catch (err) {
      console.log('Login error:', err);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <Card className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Вхід</h1>
          <p className="mt-2 text-gray-600">Увійдіть до свого облікового запису</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Input
            label="Email"
            type="email"
            {...register('email', {
              required: 'Email обов\'язковий',
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: 'Невірний формат email'
              }
            })}
            error={errors.email?.message}
          />

          <Input
            label="Пароль"
            type="password"
            {...register('password', {
              required: 'Пароль обов\'язковий',
              minLength: {
                value: 6,
                message: 'Пароль має бути не менше 6 символів'
              }
            })}
            error={errors.password?.message}
          />

          <Button type="submit" className="w-full" isLoading={isLoading}>
            Увійти
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            Немає облікового запису?{' '}
            <Link to="/register" className="text-primary-600 hover:text-primary-700 font-medium">
              Зареєструватися
            </Link>
          </p>
        </div>
      </Card>
    </div>
  );
};
