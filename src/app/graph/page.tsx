import { GraphView } from '@components/graph/graph-view';
import { getQueryClient } from '@lib/query-client';
import { WINDOW_MAX_NODES } from '@services/graph/graph.constants';
import { metaOptions, windowOptions } from '@services/graph/graph.options';
import { HydrationBoundary, dehydrate } from '@tanstack/react-query';

interface PageProps {
  searchParams: Promise<Record<string, string>>;
}

const parseNumber = (value: Optional<string>): Optional<number> => {
  if (value === undefined) return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
};

const Page: React.FC<PageProps> = async ({ searchParams }) => {
  const { x, y, zoom } = await searchParams;

  const queryClient = getQueryClient();

  const meta = await queryClient.fetchQuery(metaOptions());

  await queryClient.prefetchQuery(
    windowOptions({
      xMin: meta.bounds.xMin,
      xMax: meta.bounds.xMax,
      yMin: meta.bounds.yMin,
      yMax: meta.bounds.yMax,
      visibleXMin: meta.bounds.xMin,
      visibleXMax: meta.bounds.xMax,
      visibleYMin: meta.bounds.yMin,
      visibleYMax: meta.bounds.yMax,
      maxNodes: WINDOW_MAX_NODES,
    }),
  );

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <GraphView
        initial={{
          x: parseNumber(x),
          y: parseNumber(y),
          zoom: parseNumber(zoom),
        }}
      />
    </HydrationBoundary>
  );
};

export default Page;
