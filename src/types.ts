export interface Post {
  id: string;
  title: string;
  date: string;
  summary: string;
  tags: string[];
  externalLink: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  /** Omitted for private projects that have no public URL. */
  link?: string;
  /** Optional internal route (e.g. interactive demo). */
  internalLink?: string;
  internalLabel?: string;
  year?: string;
  status: 'Active' | 'Archived' | 'Researching' | 'Private';
  category?: 'exploit' | 'tool' | 'web';
  tags?: string[];
  highlights?: string[];
}

export enum View {
  HOME = 'HOME',
  ABOUT = 'ABOUT',
  WRITING = 'WRITING',
  WRITING_ARTICLE = 'WRITING_ARTICLE',
  PROJECTS = 'PROJECTS',
  DISCLOSURES = 'DISCLOSURES',
  NETRUNNER = 'NETRUNNER',
  NOT_FOUND = 'NOT_FOUND',
}

export interface PublishedCVE {
  id: string;
  cve: string;
  title: string;
  vendor: string;
  severity: string;
  year: string;
  description: string;
  link: string;
  role: 'Reporter' | 'Exploit Author';
}

export interface Acknowledgment {
  company: string;
  platform: string;
}

export interface ExperienceEntry {
  company: string;
  role: string;
  period: string;
  highlight: string;
}

/** A single row of the Home Evidence ledger. */
export interface EvidenceMetric {
  label: string;
  value: string;
  valueDetail?: string;
  detail: string;
}
