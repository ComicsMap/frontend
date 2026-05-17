'use client';

import { createSessionDataSchema } from '@comics-map/shared/schemas';
import { CreateSessionData } from '@comics-map/shared/types';
import { Button } from '@components/ui/button';
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@components/ui/form';
import { Input } from '@components/ui/input';
import ROUTES from '@constants/routes';
import { zodResolver } from '@hookform/resolvers/zod';
import { createSessionOptions } from '@services/sessions/sessions.options';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';

export const SignInForm: React.FC = () => {
  const router = useRouter();
  const form = useForm({
    resolver: zodResolver(createSessionDataSchema),
    defaultValues: {
      login: '',
      password: '',
    },
  });
  const { mutate: createSession, isPending } = useMutation(
    createSessionOptions(),
  );

  const handleSubmit = (data: CreateSessionData) => {
    if (isPending) return;

    createSession(data, {
      onSuccess: () => {
        router.replace(ROUTES.home());
      },
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="login"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email or Username</FormLabel>
              <Input {...field} autoComplete="username" />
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
              <Input
                {...field}
                type="password"
                autoComplete="current-password"
              />
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={isPending} className="w-full">
          Sign In
        </Button>
      </form>
    </Form>
  );
};
