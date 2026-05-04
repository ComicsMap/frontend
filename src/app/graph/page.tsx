import { GraphView } from '@components/graph/graph-view';
import { Metadata } from 'next';
import { redirect } from 'next/navigation';

export const metadata: Metadata = {
  title: 'Graph',
};

interface PageProps {
  searchParams: Promise<Record<string, string>>;
}

const Page: React.FC<PageProps> = async ({ searchParams }) => {
  const { root, sheet } = await searchParams;
  if (!root && !sheet) redirect('/');
  if (!root) redirect(`/graph?issue=${sheet}&sheet=${sheet}`);

  return <GraphView rootUuid={root} />;
};

export default Page;
