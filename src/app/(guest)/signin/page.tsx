import {
  AuthViewLayout,
  FormCard,
  FormCardSeparator,
  HeroWrapper,
} from '@components/auth/auth-view-layout';
import { SignInForm } from '@components/auth/forms/signin-form';

export const metadata = {
  title: 'Sign In',
};

const Page: React.FC = () => (
  <AuthViewLayout>
    <HeroWrapper></HeroWrapper>
    <FormCard from="signin">
      <SignInForm />
      <FormCardSeparator />
    </FormCard>
  </AuthViewLayout>
);

export default Page;
