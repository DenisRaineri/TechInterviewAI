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
  confirmRegistrationSchema,
  registerSchema,
  type ConfirmRegistrationInput,
  type RegisterInput,
} from '@/validators/auth.schema';

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState<'register' | 'confirm'>('register');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const registerForm = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '' },
  });

  const confirmForm = useForm<ConfirmRegistrationInput>({
    resolver: zodResolver(confirmRegistrationSchema),
    defaultValues: { email: '', confirmationCode: '' },
  });

  async function onRegister(data: RegisterInput) {
    setLoading(true);

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!result.success) {
        toast.error(result.error?.message ?? 'Erro ao cadastrar');
        return;
      }

      setEmail(data.email);
      confirmForm.setValue('email', data.email);
      setStep('confirm');
      toast.success('Cadastro realizado! Verifique seu email.');
    } catch {
      toast.error('Erro de conexão. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  async function onConfirm(data: ConfirmRegistrationInput) {
    setLoading(true);

    try {
      const response = await fetch('/api/auth/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!result.success) {
        toast.error(result.error?.message ?? 'Erro ao confirmar cadastro');
        return;
      }

      toast.success('Conta confirmada! Faça login para continuar.');
      router.push('/login');
    } catch {
      toast.error('Erro de conexão. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  if (step === 'confirm') {
    return (
      <AuthLayout
        title="Confirmar email"
        description={`Digite o código enviado para ${email}`}
        footer={
          <>
            Já confirmou? <AuthLink href="/login">Fazer login</AuthLink>
          </>
        }
      >
        <form onSubmit={confirmForm.handleSubmit(onConfirm)} className="space-y-4">
          <input type="hidden" {...confirmForm.register('email')} />

          <div className="space-y-2">
            <Label htmlFor="confirmationCode">Código de confirmação</Label>
            <Input
              id="confirmationCode"
              placeholder="123456"
              maxLength={6}
              {...confirmForm.register('confirmationCode')}
            />
            {confirmForm.formState.errors.confirmationCode && (
              <p className="text-sm text-destructive">
                {confirmForm.formState.errors.confirmationCode.message}
              </p>
            )}
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Confirmando...' : 'Confirmar conta'}
          </Button>
        </form>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Criar conta"
      description="Comece sua jornada de preparação para entrevistas"
      footer={
        <>
          Já tem conta? <AuthLink href="/login">Entrar</AuthLink>
        </>
      }
    >
      <form onSubmit={registerForm.handleSubmit(onRegister)} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">Nome completo</Label>
          <Input id="name" placeholder="Seu nome" {...registerForm.register('name')} />
          {registerForm.formState.errors.name && (
            <p className="text-sm text-destructive">
              {registerForm.formState.errors.name.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="seu@email.com"
            {...registerForm.register('email')}
          />
          {registerForm.formState.errors.email && (
            <p className="text-sm text-destructive">
              {registerForm.formState.errors.email.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Senha</Label>
          <Input id="password" type="password" {...registerForm.register('password')} />
          {registerForm.formState.errors.password && (
            <p className="text-sm text-destructive">
              {registerForm.formState.errors.password.message}
            </p>
          )}
          <p className="text-xs text-muted-foreground">
            Mínimo 8 caracteres, com maiúscula, minúscula, número e caractere especial
          </p>
        </div>

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'Cadastrando...' : 'Criar conta'}
        </Button>
      </form>
    </AuthLayout>
  );
}
