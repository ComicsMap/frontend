import { UserRole } from '@comics-map/shared/entities';
import ROUTES from '@constants/routes';
import { retrieveSessionCached } from '@services/sessions/sessions.api';
import { redirect } from 'next/navigation';

export const metadata = {
  title: {
    template: `Admin - %s`,
    default: 'Admin',
  },
};

const ALLOWED_ROLES: UserRole[] = [UserRole.Admin, UserRole.Owner];

const AdminLayout: React.FC<React.PropsWithChildren> = async ({ children }) => {
  const session = await retrieveSessionCached('current');

  if (session?.user && !ALLOWED_ROLES.includes(session?.user.role))
    redirect(ROUTES.home());

  return children;
};

export default AdminLayout;
