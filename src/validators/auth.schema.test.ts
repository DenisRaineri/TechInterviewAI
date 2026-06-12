import { describe, expect, it } from 'vitest';
import {
  registerSchema,
  loginSchema,
  confirmRegistrationSchema,
  resetPasswordSchema,
} from '@/validators/auth.schema';

describe('auth validators', () => {
  it('validates register input', () => {
    const result = registerSchema.safeParse({
      email: 'lucas@email.com',
      password: 'SenhaForte@123',
      name: 'Lucas Silva',
    });

    expect(result.success).toBe(true);
  });

  it('rejects weak password on register', () => {
    const result = registerSchema.safeParse({
      email: 'lucas@email.com',
      password: 'fraca',
      name: 'Lucas Silva',
    });

    expect(result.success).toBe(false);
  });

  it('validates login input', () => {
    const result = loginSchema.safeParse({
      email: 'lucas@email.com',
      password: 'SenhaForte@123',
    });

    expect(result.success).toBe(true);
  });

  it('validates confirmation code length', () => {
    const result = confirmRegistrationSchema.safeParse({
      email: 'lucas@email.com',
      confirmationCode: '12345',
    });

    expect(result.success).toBe(false);
  });

  it('validates reset password input', () => {
    const result = resetPasswordSchema.safeParse({
      email: 'lucas@email.com',
      confirmationCode: '123456',
      newPassword: 'NovaSenha@456',
    });

    expect(result.success).toBe(true);
  });
});
