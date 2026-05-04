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
  contributions: string[];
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
};

export type ListIssuesQuery = {
  offset?: number;
  limit?: number;
};

export type ListIssuesResponse = {
  results: Issue[];
};

export type RetrieveIssueResponse = Issue;
