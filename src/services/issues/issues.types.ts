export enum Publisher {
  Marvel = 'MARVEL',
  DC = 'DC',
}

export enum ContributorRole {
  Writer = 'WRITER',
  Artist = 'ARTIST',
  CoverArtist = 'COVER_ARTIST',
}

export type Person = {
  uuid: string;
  displayName: string;
};

export type IssueContributor = {
  uuid: string;
  person: Person;
  role: ContributorRole;
};

export type Cover = {
  uuid: string;
  contributors: string[];
  url: string;
  isVariant: boolean;
};

export type Issue = {
  uuid: string;
  title: string;
  synopsis: Nullable<string>;
  publisher: string;
  contributors: IssueContributor[];
  covers: Cover[];
  publishedAt: Date;
  position: Nullable<{ x: number; y: number }>;
};

export type ListIssuesQuery = {
  keyword?: string;
  publisher?: Publisher | Publisher[];
  barcode?: string | string[];
  offset?: number;
  limit?: number;
};

export type ListIssuesResponse = {
  results: Issue[];
};

export type RetrieveIssueResponse = Issue;

export type CoverWithContributors = Omit<Cover, 'contributors'> & {
  contributors: IssueContributor[];
};
