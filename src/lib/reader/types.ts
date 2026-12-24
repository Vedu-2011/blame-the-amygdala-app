export type Verdict = "too-strong" | "fair" | "not-this-kind" | "cant-tell";
export type Span = { start: number; end: number };
export type Hit = Span & { id: string; text: string };

export type Reading = {
  verdict: Verdict;
  /** One plain sentence: why this answer. Never contains a number. */
  why: string;
  /** Which rule decided, for the method page and the tests. */
  rule: string;
  area: Hit | null;
  topic: Hit | null;
  /** The words that make the leap, to be struck out. */
  weak: Span[];
};

export type Lexicon = {
  /** Names too big to give one count: "prefrontal cortex". */
  tooBroad?: string[];
  /** Names of an exact spot with no count of its own. */
  noCount?: string[];
  /** id -> words that name the area, lower case. */
  areas: { id: string; name: string; words: string[] }[];
  /** rank 2: a named feeling. 1: a loose word. 0: something people see, hear or do. */
  topics: { id: string; name: string; words: string[]; rank?: number }[];
};
