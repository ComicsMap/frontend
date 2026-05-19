import {
  AuthViewLayout,
  FormCard,
  FormCardSeparator,
  FormCardTitle,
  GoogleOAuthButton,
  HeroWrapper,
  OAuthButtonsWrapper,
} from '@components/auth/auth-view-layout';
import { SignUpForm } from '@components/auth/forms/signup-form';

export const metadata = {
  title: 'Sign Up',
};

const Page: React.FC = () => (
  <AuthViewLayout>
    <HeroWrapper></HeroWrapper>
    <FormCard from="signup">
      <FormCardTitle>Sign Up</FormCardTitle>
      <SignUpForm />
      <FormCardSeparator />
      <OAuthButtonsWrapper>
        <GoogleOAuthButton />
      </OAuthButtonsWrapper>
    </FormCard>
  </AuthViewLayout>
);

export default Page;
