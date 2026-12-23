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
  /** id -> words that name the area, lower case. */
  areas: { id: string; name: string; words: string[] }[];
  topics: { id: string; name: string; words: string[] }[];
};
