import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

interface RegisterForm {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export const Register: React.FC = () => {
  const { register, handleSubmit, watch, formState: { errors } } = useForm<RegisterForm>();
  const { register: registerUser, isLoading, error, clearError } = useAuthStore();
  const navigate = useNavigate();

  const name = watch('name');
  const email = watch('email');
  const password = watch('password');
  const confirmPassword = watch('confirmPassword');

  useEffect(() => {
    return () => {
      clearError();
    };
  }, [clearError]);

  useEffect(() => {
    if (error) {
      clearError();
    }
  }, [name, email, password, confirmPassword]);

  const onSubmit = async (data: RegisterForm, e?: React.BaseSyntheticEvent) => {
    e?.preventDefault();
    
    try {
      await registerUser(data.name, data.email, data.password);

      navigate('/rooms');
    } catch (err) {
      console.log('Registration error:', err);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <Card className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Реєстрація</h1>
          <p className="mt-2 text-gray-600">Створіть новий обліковий запис</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Input
            label="Ім'я"
            {...register('name', {
              required: 'Ім\'я обов\'язкове',
              minLength: {
                value: 2,
                message: 'Ім\'я має бути не менше 2 символів'
              }
            })}
            error={errors.name?.message}
          />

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

          <Input
            label="Підтвердження паролю"
            type="password"
            {...register('confirmPassword', {
              required: 'Підтвердження паролю обов\'язкове',
              validate: (value) =>
                value === watch('password') || 'Паролі не співпадають'
            })}
            error={errors.confirmPassword?.message}
          />

          <Button type="submit" className="w-full" isLoading={isLoading}>
            Зареєструватися
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            Вже є обліковий запис?{' '}
            <Link to="/login" className="text-primary-600 hover:text-primary-700 font-medium">
              Увійти
            </Link>
          </p>
        </div>
      </Card>
    </div>
  );
};
