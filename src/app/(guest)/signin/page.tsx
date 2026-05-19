import {
  AuthViewLayout,
  FormCard,
  FormCardSeparator,
  FormCardTitle,
  GoogleOAuthButton,
  HeroWrapper,
  OAuthButtonsWrapper,
} from '@components/auth/auth-view-layout';
import { SignInForm } from '@components/auth/forms/signin-form';

export const metadata = {
  title: 'Sign In',
};

const Page: React.FC = () => (
  <AuthViewLayout>
    <HeroWrapper></HeroWrapper>
    <FormCard from="signin">
      <FormCardTitle>Sign In</FormCardTitle>
      <SignInForm />
      <FormCardSeparator />
      <OAuthButtonsWrapper>
        <GoogleOAuthButton />
      </OAuthButtonsWrapper>
    </FormCard>
  </AuthViewLayout>
);

export default Page;
