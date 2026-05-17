import { Navbar } from '@components/layout/navbar';

const Layout: React.FC<React.PropsWithChildren> = ({ children }) => {
  return (
    <>
      <header className="sticky top-0 z-10">
        <Navbar />
      </header>
      {children}
    </>
  );
};

export default Layout;
