'use client';

import { createUserDataSchema } from '@comics-map/shared/schemas';
import { Button } from '@components/ui/button';
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@components/ui/form';
import { Input } from '@components/ui/input';
import { PasswordInput } from '@components/ui/input/password-input';
import { PasswordStrengthMeter } from '@components/ui/password-strength-meter';
import ROUTES from '@constants/routes';
import { zodResolver } from '@hookform/resolvers/zod';
import { createSessionOptions } from '@services/sessions/sessions.options';
import { createUserOptions } from '@services/users/users.options';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

const schema = createUserDataSchema
  .extend({
    confirmPassword: createUserDataSchema.shape.password,
    acceptTerms: z.boolean(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
  })
  .refine((data) => data.acceptTerms, {
    message: 'You must accept the terms and conditions',
  });

type FormData = z.infer<typeof schema>;

export const SignUpForm: React.FC = () => {
  const router = useRouter();
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
      acceptTerms: true,
    },
  });
  const { mutate: createUser, isPending: isCreatingUser } =
    useMutation(createUserOptions());
  const { mutate: createSession, isPending: isCreatingSession } = useMutation(
    createSessionOptions(),
  );
  const isPending = isCreatingUser || isCreatingSession;

  const handleSubmit = (data: FormData) => {
    if (isPending) return;

    createUser(
      {
        username: data.username,
        email: data.email,
        password: data.password,
      },
      {
        onSuccess: () => {
          createSession(
            { login: data.email, password: data.password },
            { onSuccess: () => router.replace(ROUTES.home()) },
          );
        },
      },
    );
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="username"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Username</FormLabel>
              <Input {...field} autoComplete="username" />
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <Input {...field} autoComplete="email" />
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <PasswordInput {...field} autoComplete="new-password" />
              <PasswordStrengthMeter password={field.value} />
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="confirmPassword"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Confirm Password</FormLabel>
              <PasswordInput {...field} autoComplete="new-password" />
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={isPending} className="w-full">
          Sign Up{' '}
        </Button>
      </form>
    </Form>
  );
};
