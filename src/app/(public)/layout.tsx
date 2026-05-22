import { Header } from '@components/layout';
import { Navbar } from '@components/layout/navbar';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Graph',
};

const GraphLayout: React.FC<React.PropsWithChildren> = ({ children }) => (
  <>
    <Header>
      <Navbar />
    </Header>
    {children}
  </>
);

export default GraphLayout;
