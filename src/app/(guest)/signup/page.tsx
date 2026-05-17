import {
  AuthViewLayout,
  FormCard,
  FormCardSeparator,
  HeroWrapper,
} from '@components/auth/auth-view-layout';
import { SignUpForm } from '@components/auth/forms/signup-form';

export const metadata = {
  title: 'Sign Up',
};

const Page: React.FC = () => (
  <AuthViewLayout>
    <HeroWrapper></HeroWrapper>
    <FormCard from="signup">
      <SignUpForm />
      <FormCardSeparator />
    </FormCard>
  </AuthViewLayout>
);

export default Page;
