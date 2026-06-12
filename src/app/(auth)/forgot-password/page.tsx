'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AuthLayout, AuthLink } from '@/components/shared/auth-layout';
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  type ForgotPasswordInput,
  type ResetPasswordInput,
} from '@/validators/auth.schema';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState<'request' | 'reset'>('request');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const forgotForm = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const resetForm = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { email: '', confirmationCode: '', newPassword: '' },
  });

  async function onForgot(data: ForgotPasswordInput) {
    setLoading(true);

    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!result.success) {
        toast.error(result.error?.message ?? 'Erro ao solicitar recuperação');
        return;
      }

      setEmail(data.email);
      resetForm.setValue('email', data.email);
      setStep('reset');
      toast.success('Código enviado para seu email');
    } catch {
      toast.error('Erro de conexão. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  async function onReset(data: ResetPasswordInput) {
    setLoading(true);

    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!result.success) {
        toast.error(result.error?.message ?? 'Erro ao redefinir senha');
        return;
      }

      toast.success('Senha alterada com sucesso!');
      router.push('/login');
    } catch {
      toast.error('Erro de conexão. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  if (step === 'reset') {
    return (
      <AuthLayout
        title="Redefinir senha"
        description={`Digite o código enviado para ${email}`}
        footer={
          <>
            Lembrou a senha? <AuthLink href="/login">Fazer login</AuthLink>
          </>
        }
      >
        <form onSubmit={resetForm.handleSubmit(onReset)} className="space-y-4">
          <input type="hidden" {...resetForm.register('email')} />

          <div className="space-y-2">
            <Label htmlFor="confirmationCode">Código</Label>
            <Input
              id="confirmationCode"
              placeholder="123456"
              maxLength={6}
              {...resetForm.register('confirmationCode')}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="newPassword">Nova senha</Label>
            <Input id="newPassword" type="password" {...resetForm.register('newPassword')} />
            {resetForm.formState.errors.newPassword && (
              <p className="text-sm text-destructive">
                {resetForm.formState.errors.newPassword.message}
              </p>
            )}
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Salvando...' : 'Redefinir senha'}
          </Button>
        </form>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Recuperar senha"
      description="Enviaremos um código para redefinir sua senha"
      footer={
        <>
          Lembrou a senha? <AuthLink href="/login">Fazer login</AuthLink>
        </>
      }
    >
      <form onSubmit={forgotForm.handleSubmit(onForgot)} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="seu@email.com"
            {...forgotForm.register('email')}
          />
          {forgotForm.formState.errors.email && (
            <p className="text-sm text-destructive">
              {forgotForm.formState.errors.email.message}
            </p>
          )}
        </div>

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'Enviando...' : 'Enviar código'}
        </Button>
      </form>
    </AuthLayout>
  );
}
