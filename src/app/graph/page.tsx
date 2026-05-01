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
  const { issue } = await searchParams;
  if (!issue) redirect('/');

  return <GraphView issueUuid={issue} />;
};

export default Page;
