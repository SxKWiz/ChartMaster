"use client";

import { useAuth } from '@/hooks/use-auth';
import { LoginForm } from './login-form';

export const AuthGate = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();

  if (!user) {
    return <LoginForm />;
  }

  return <>{children}</>;
};
