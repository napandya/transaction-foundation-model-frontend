export type Pair = [title: string, body: string];

export interface Program {
  classification: string;
  tagline: string;
  statement: string;
  facts: Pair[];
}
export interface Person {
  name: string;
  title: string;
  bio: string;
  photo?: string;
}
export interface TeamGroup {
  name: string;
  owns: string;
  people: Person[];
}
export interface Brief {
  runId: string;
  date: string;
  author: string;
  title: string;
  lead: string;
  known: Pair[];
  unknown: Pair[];
  decisions: Pair[];
  next: Pair[];
}
export interface Example {
  tx: [time: string, merchant: string | null, amount: string, channel: string][];
  guesses: [merchant: string, percent: number][];
}
export type Resource = [title: string, source: string, why: string, url: string];

export interface Content {
  program: Program;
  teams: TeamGroup[];
  brief: Brief;
}
