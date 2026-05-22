import {
  Cover,
  CoverWithContributors,
  IssueContributor,
} from '@services/issues/issues.types';

export const populateCoverContributors = (
  cover: Cover,
  contributors: IssueContributor[],
): CoverWithContributors => ({
  ...cover,
  contributors: contributors.filter((contributor) =>
    cover.contributors.includes(contributor.uuid),
  ),
});

export const getCoverAlt = (cover: CoverWithContributors) => {
  const names = cover.contributors.map(
    (contributor) => contributor.person.displayName,
  );
  const contributors =
    names.length > 1
      ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`
      : names[0];
  return `${cover?.isVariant ? 'Variant Cover' : 'Cover'} by ${contributors}`;
};
