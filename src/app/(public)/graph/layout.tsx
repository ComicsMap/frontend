import { Navbar } from '@components/layout/navbar';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Graph',
};

const GraphLayout: React.FC<React.PropsWithChildren> = ({ children }) => (
  <>
    <header className="sticky top-0 z-10">
      <Navbar />
    </header>
    {children}
  </>
);

export default GraphLayout;
