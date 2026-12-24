import type { Hit, Lexicon, Reading, Span, Verdict } from "./types";

/**
 * The sentence reader. Plain rules, no language model, no network.
 * The question it answers: does the sentence go from "this area was active" to "so they felt X"?
 * Going from a known feeling or task to the area is the direction studies actually test.
 */

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\\?[\s-]+/g, "[\\s-]+");
const all = (re: RegExp, text: string): Span[] =>
  [...text.matchAll(new RegExp(re.source, "gi"))].map((m) => ({ start: m.index, end: m.index + m[0].length }));

// "fear center": a nickname that already contains the leap.
const NICKNAME =
  /\b(?:brain(?:['’]s)?\s+)?(?:(?:own|so-called)\s+)?["“'‘]?(fear|pleasure|reward|love|pain|disgust|empathy|anger|memory|language|emotion(?:al)?|addiction|happiness|anxiety)[\s-]+(?:cent(?:er|re)s?|hubs?|spots?|headquarters)\b["”'’]?/;
const NICK_AREA: Record<string, string[]> = {
  fear: ["amygdala"], anxiety: ["amygdala"], anger: ["amygdala"], emotion: ["amygdala"], emotional: ["amygdala"],
  pleasure: ["nucleus accumbens", "ventral striatum"], reward: ["nucleus accumbens", "ventral striatum"],
  addiction: ["nucleus accumbens", "ventral striatum"], happiness: ["nucleus accumbens", "ventral striatum"],
  love: ["insula", "anterior insula"], disgust: ["insula", "anterior insula"],
  pain: ["insula", "anterior insula"], empathy: ["insula", "anterior insula"],
  memory: ["hippocampus"], language: ["broca's area", "inferior frontal gyrus"],
};

const ACT =
  /\b(?:lit|lights?|lighting|lighted)(?:\s+\w+){0,2}?\s+up\b|\b(?:light|lit)\s+(?=the\b)|\b(?:hyper|over|re)?-?(?:activ(?:e|ity|ities|ation|ations|ated|ates|ate|ating)|engag(?:e|es|ed|ing)|recruit(?:s|ed)?|fir(?:es|ed|ing)(?:\s+up)?|respon(?:d|ds|ded|se|ses|ding)|react(?:s|ed|ion|ions)?|spik(?:e|es|ed)|surg(?:e|es|ed)|ignit(?:es|ed)|switch(?:es|ed) on|turn(?:s|ed) on|kick(?:s|ed) in|blood flow|trigger(?:s|ed)?|stimulat(?:es|ed)|flar(?:es|ed)|glow(?:s|ed)?|buzz(?:es|ed|ing)?)\b/;

const INFER =
  /\b(?:which|that|this|it)\s+(?:means?|meant|proves?|proved|shows?|showed|suggests?|suggested|reveals?|revealed|indicates?|indicated|explains?|tells?\s+us)\b|\b(?:mean(?:s|t|ing)|prov(?:es|ed|ing|en)|proof|show(?:s|ed|ing)?\s+(?:that\s+)?(?=they|people|he|she|we|you|consumers|users|participants|subjects|volunteers|the\s)|suggest(?:s|ed|ing)?|reveal(?:s|ed|ing)?|indicat(?:es|ed|ing|ion)|evidence\s+(?:that|of|for)|signal(?:l?ed|l?ing)|signals\s+(?!that|which|to|from|are|in|and)|reflect(?:s|ed|ing)?|interpreted\s+as|taken\s+as|signif(?:y|ies|ying)|betray(?:s|ed|ing)?|demonstrat(?:es|ed|ing)|confirm(?:s|ed|ing)?|a\s+(?:sure\s+)?(?:sign|marker|signature|hallmark|measure)\s+(?:of|that)|(?:conclud|inferr?|deduc)(?:es?|s|ed)?\s+that|therefore|thus|hence|consequently|in\s+short|in\s+other\s+words|instead|tells?\s+us|is\s+why|that['’]s\s+why)\b|(?:,|;)?\s*\bso\b(?!\s+(?:much|many|far|called|that\s+the\s+scanner))(?=[\s,])/;

// "They loved X because the insula lit up": the feeling comes first, the scan is offered as the proof.
const BACKED_BY =
  /\b(?:because|since|we\s+know|you\s+can\s+tell|judging\s+by|judging\s+from|according\s+to|as\s+shown\s+by|as\s+seen\s+in|based\s+on|evidenced\s+by|thanks\s+to)\b|:|—/;

const GLOSS =
  /\b(?:(?:is|are|was|were|been|has\s+been|often|also|commonly|long|strongly|closely|usually|typically|a|an|the|brain|region|area|part|parts|areas|regions|one|of|that)\s+)*(?:associated\s+with|linked\s+(?:to|with)|tied\s+to|connected\s+(?:to|with)|related\s+to|known\s+for|responsible\s+for|involved\s+in|(?:region|area|part)\s+(?:for|of(?!\s+(?:the|a|an|this|that|its|our|your|their|his|her|brain)\b(?!\s+(?:human\s+)?brain\s+(?:that|which|where|for)\s+(?!(?:is|are|was|were|has|have)\b))))|the\s+seat\s+of|in\s+charge\s+of|where\s+(?:we|you)|(?:that\s+|which\s+)?(?:handles?|controls?|governs?|process(?:es)?|generates?|produces?|regulates?|drives?))\b/;

// "Associated with", "linked to" and "involved in" only say the area takes part, which is fair on its own.
const TAKES_PART = /\b(?:associated\s+with|linked\s+(?:to|with)|involved\s+in)$/;
// They still hint when the feeling is set beside the area as a label: "the insula, which is associated with disgust, flared up".
const FILLER = "(?:\\s+(?:is|are|was|were|has|have|been|be|to|long|also|often|most|more|widely|generally|commonly|usually|typically|frequently|strongly|closely|known|thought|believed|said|(?:(?:previous|past|earlier|many|some|other)\\s+)?(?:studies|research|scientists|researchers)))*";
const KIND = "(?:(?:a|an|the|one|another)\\s+)?(?:[a-z-]+\\s+){0,3}(?:areas?|regions?|parts?|structures?)(?:\\s+(?:of|in)\\s+the\\s+(?:human\\s+)?brain)?";
const LABEL_AFTER = new RegExp(
  `^["”’]?(?:\\s+(?:of|in)\\s+the\\s+(?:human\\s+)?brain)?(?:\\s*(?:[,(–—]|\\s-\\s)["”’]?\\s*(?:${KIND})?(?:\\s*\\b(?:which|that)\\b)?|\\s+(?:which|that)|[^,;:.()–—]{1,40},\\s*${KIND}(?:\\s+(?:which|that))?)${FILLER}\\s*$`, "i");
const LABEL_BEFORE = /\b(?:areas?|regions?|parts?)\b[^,;:.()–—]*$/;
// "Mainly associated with" gives the area one chief job, so it stays a hint.
const CHIEFLY = /\b(?:primarily|mainly|mostly|chiefly|solely|exclusively)\s+$/;
/** Things people are shown. Naming one is not the same as testing a feeling or a task. */
const SHOWN = new Set(["vision", "hearing", "faces", "music", "food", "money", "smell", "touch"]);

// "Control" is a verb in "areas that control fear", but not in "control rats", "motor control" or "compared with controls".
const NOT_A_VERB =
  /\bcontrol(?=[\s-]+(?:rats?|mice|mouse|animals?|monkeys?|groups?|subjects?|participants?|volunteers?|patients?|children|adults?|individuals?|conditions?|tasks?|trials?)\b(?!['’]))|(?<=\b(?:motor|movement|cognitive|executive|inhibitory|impulse|attentional|emotional|self|healthy|matched|normal|than|versus|vs\.?|compared\s(?:to|with))[\s-]{1,3})controls?\b/gi;
const blank = (m: string) => "_".repeat(m.length);

const WHEN =
  /\b(?:when(?:ever)?|while|as|during|after|before|in\s+response\s+to|in\s+reaction\s+to|exposed\s+to|shown|show(?:ed)?\s+(?:pictures|photos|images)|(?:who|they|people|participants|volunteers)\s+(?:saw|viewed|watched|heard|felt)|viewing|watching|looking\s+at|listening\s+to|seeing|hearing|asked\s+to|told\s+to|in\s+(?:people|participants|volunteers|patients)\s+(?:who|with))\b/;

const NOT =
  /\b(?:not|n['’]t|cannot|never|no\s+(?:proof|evidence|sign|guarantee)|rather\s+than|myth|isn['’]t|doesn['’]t|don['’]t|can['’]t|didn['’]t|wrong\s+to|mistake|too\s+simple|oversimpl\w+|leap)\b/;
const MYTH = /\b(?:myth|wrong\s+to|mistake|too\s+simple|oversimpl\w+|leap|fallacy)\b/;
const MAYBE = /\b(?:may|might|could|possibly|perhaps|one\s+possib\w+|among\s+other|consistent\s+with)\b/;

const STRUCTURE =
  /\b(?:larger|bigger|smaller|thicker|thinner|shr[aiu]nk\w*|shrinks?|grew|grows?|volume|size|gr[ae]y\s+matter|white\s+matter|structure|shaped?|located|lies|sits|tissue|lesions?|damage[ds]?|removed|surgery|injur\w+|tumou?rs?|neurons?|cells|receptors?|mice|mouse|rats?|monkeys?|stroke|connect(?:ion|ions|ivity)|wired|wiring|implant\w*|electrodes?)\b/;
const BRAIN = /\b(?:brains?|cortex|cortical|neural|neuro\w*|f?MRI|scans?|scanners?|lobes?|gyrus|sulcus|subcortical)\b/;
const OTHER_AREA =
  /\b(?:zona incerta|habenula|claustrum|(?:[a-z-]+\s+){0,2}(?:cortex|gyrus|sulcus|lobule|lobes?|nucleus|nuclei|striatum|thalamus|colliculus|cerebell\w+|brainstem|junction))\b/;

// "The amygdala controls fear" gives an area the whole job. "Plays a part in" does not.
const WHOLE_JOB = /\b(?:responsible\s+for|in\s+charge\s+of|the\s+seat\s+of|(?:is|are)\s+where\s+(?:we|you)|(?:is|are)\s+where\s+(?=(?:\w+\s+){1,3}(?:lives?|resides?|happens?|(?:is|are)\s+(?:stored|made)|comes?\s+from)\b)|controls?|governs?|generates?|produces?|houses?)\b/;
// "Fear memories are stored in the amygdala."
const KEPT_IN = /\b(?:stored|encoded|housed|lives?|resides?|contained|found|made)\s+(?:in|by)\b|\b(?:generated|controlled|governed|produced|created)\s+by\b/;
// "The seat of empathy: the anterior insula."
const SEAT = /\bthe\s+(?:seat|home)\s+of\s+/;
// "The hippocampus is the brain's storyteller."
const PET_NAME = /\b(?:is|are|as|called|dubbed|nicknamed|or|,)\s+["“]?(?:the|your|our)\s+brain['’]s\s+(?!(?:largest|biggest|smallest|main|most|outer|inner|own|left|right|two|surface|response|ability|activity)\b)["“‘]?[a-z-]+(?:\s+[a-z-]+)?/;
// "amygdala (anxiety)"
const TAG = /^\s*\(\s*$/;
const PART_OF = /\b(?:helps?|part|partly|parts?|role|one\s+of|among|contributes?|along\s+with|together\s+with|network|many|several|other)\b/;

/** The job is shared. Narrower than PART_OF, because "the lateral part of the amygdala" is only a place. */
const SHARED = /\b(?:partly|partially|in\s+part|helps?|one\s+of|among|along\s+with|together\s+with|networks?|several|other)\b/;

/** Words whose plain meaning is a state of mind, even when there are no counts for them. */
const STATE =
  /\b(?:felt|feel(?:s|ing|ings)?|want(?:s|ed)?|crav\w+|excite\w*|happ(?:y|iness)|joy\w*|sad(?:ness)?|bored|boredom|jealous\w*|guilt\w*|asham\w+|shame|proud|pride|trust\w*|lying|lie[sd]?|hat(?:e|ed|red)|desire\w*|lov(?:e|es|ed|ing)|enjoy\w*|afraid|angry|anger|addict\w*|care[ds]?|believ\w+|think(?:s|ing)?)\b/;

// "the anterior cingulate, a part of the brain that processes X, ..."
const ASIDE = /,\s*(?:a|an|the)\s+(?:part|area|region)\s+(?:of\s+the\s+brain\s+)?(?:that|which|associated|linked|tied|known|responsible)\b/;
const asideEnd = (text: string, from: number) => { const n = text.slice(from + 1).search(/[,.;)]/); return n < 0 ? text.length : from + 1 + n; };

export function findAll(text: string, entries: { id: string; words: string[] }[]): Hit[] {
  const hits: Hit[] = [];
  for (const e of entries)
    for (const w of e.words)
      for (const m of text.matchAll(new RegExp(`(?<![\\w-])${esc(w)}(?![\\w])`, "gi")))
        hits.push({ id: e.id, start: m.index, end: m.index + m[0].length, text: m[0] });
  // Longest match wins where two overlap ("anterior insula" beats "insula").
  hits.sort((a, b) => b.end - b.start - (a.end - a.start) || a.start - b.start);
  const kept: Hit[] = [];
  for (const h of hits) if (!kept.some((k) => h.start < k.end && k.start < h.end)) kept.push(h);
  return kept.sort((a, b) => a.start - b.start);
}

export function read(raw: string, lex: Lexicon): Reading {
  const text = raw.slice(0, 1200);
  let areas = findAll(text, lex.areas);
  // The "visual" in "visual cortex" is a place, not a topic.
  let topics = findAll(text, lex.topics).filter((t) => !areas.some((a) => t.start < a.end && a.start < t.end))
    // "Oxidative stress" is chemistry inside cells, not a feeling.
    .filter((t) => !/\boxidative[\s-]{1,3}$/i.test(text.slice(Math.max(0, t.start - 14), t.start)));
  // The same text with every "control" that is not a verb blanked out, so places still line up.
  const verbs = text.replace(NOT_A_VERB, blank);
  /** Is this "associated with FEELING" set beside the area as its label, in a sentence that names nothing else that was tested? */
  const isLabel = (g: Span): boolean => {
    if (/involved\s+in$/i.test(text.slice(g.start, g.end))) return false;
    // Where "associated with" itself starts, without the "a region" or "is often" in front of it.
    const core = g.start + text.slice(g.start, g.end).search(/\S+\s+\S+$/);
    if (CHIEFLY.test(text.slice(0, g.start))) return true;
    const t = topics.find((x) => x.start >= g.start && x.start - g.end < 60 && rank.get(x.id)! > 0);
    if (!t || topics.some((x) => x.end <= Math.min(g.start, areas[0].start) && rank.get(x.id)! > 0 && !SHOWN.has(x.id))) return false;
    if (areas.some((a) => a.end <= g.start && LABEL_AFTER.test(text.slice(a.end, core)))) return true;
    return LABEL_BEFORE.test(text.slice(0, g.end)) && areas.some((a) => a.start >= t.end && a.start - t.end < 60 && /[,:(–—]/.test(text.slice(t.end, a.start)));
  };
  const out = (verdict: Verdict, rule: string, why: string, weak: Span[] = [], area: Hit | null = areas[0] ?? null, topic: Hit | null = topics[0] ?? null): Reading =>
    ({ verdict, rule, why, weak, area, topic });

  const nick = text.match(NICKNAME);
  const nickSpan = nick ? { start: nick.index!, end: nick.index! + nick[0].length } : null;
  if (nick && nickSpan) {
    const word = nick[1].toLowerCase();
    // The feeling inside "fear center" is part of the nickname, so it is not evidence of a tested feeling.
    topics = topics.filter((t) => t.start >= nickSpan.end || t.end <= nickSpan.start);
    const t = findAll(word === "emotional" ? "emotion" : word, lex.topics)[0];
    if (t) topics.push({ ...t, ...nickSpan, text: nick[0] });
    if (!areas.length) {
      const a = lex.areas.find((x) => (NICK_AREA[word] ?? []).some((n) => x.words.includes(n)));
      if (a) areas = [{ id: a.id, ...nickSpan, text: nick[0] }];
    }
  }

  // A named feeling beats a loose word ("emotion") or a thing people were shown ("faces").
  const rank = new Map(lex.topics.map((t) => [t.id, t.rank ?? 1]));
  const pick = (ok: (t: Hit) => boolean): Hit | undefined =>
    topics.filter(ok).sort((a, b) => rank.get(b.id)! - rank.get(a.id)! || a.start - b.start)[0];

  const acts = all(ACT, text);
  const hasArea = areas.length > 0;
  const state = topics.length > 0 || STATE.test(text);

  if (!hasArea && !BRAIN.test(text) && !OTHER_AREA.test(text))
    return out("not-this-kind", "no-brain", "It doesn’t name a brain area.");
  if (!hasArea) {
    if (acts.length && state && findAll(text, [{ id: "broad", words: lex.tooBroad ?? [] }]).length)
      return out("cant-tell", "too-broad", "The area it names is too big, or too loosely defined, for one count.");
    if (OTHER_AREA.test(text) && acts.length && state)
      return out("cant-tell", "unknown-area", "It names a brain area I have no study counts for.");
    if (state && /scan|MRI|brain/i.test(text) && (INFER.test(text) || acts.length || /\bshow/i.test(text)))
      return out("cant-tell", "no-area", "It leans on brain scans but never says which area was active.");
    return out("not-this-kind", "no-area-no-claim", "It doesn’t say that one brain area was active.");
  }

  // "does not prove", "is a myth": a warning. "They weren't bored: X lit up, so they were scared" is still a leap.
  const claims = all(INFER, text).some((i) => i.start > areas[0].start && !NOT.test(text.slice(Math.max(0, i.start - 28), i.start + 4)));
  if (NOT.test(text) && (!claims || MYTH.test(text)) && state && (acts.length || nickSpan))
    return out("fair", "says-not", "It warns against reading a feeling from one area, or says the link was not there.");

  // A nickname gives the area one job, whatever else the sentence says.
  if (nickSpan) {
    const t = topics.find((x) => x.start === nickSpan.start) ?? null;
    const guessed = areas[0].start === nickSpan.start;
    const its = lex.areas.find((a) => a.id === areas[0].id)?.name;
    return out("too-strong", "nickname", `The nickname gives the area one job. Most areas have many.${guessed ? ` It doesn’t say which area it means, so I counted the ${its}, which the nickname is often used for.` : ""}`, [nickSpan], areas[0], t);
  }
  const pet = text.match(PET_NAME);
  if (pet && pet.index! >= areas[0].end - 1)
    return out("too-strong", "pet-name", "It gives the area one job. Most areas have many.", [{ start: pet.index!, end: pet.index! + pet[0].length }], areas[0], pick((t) => t.start >= pet.index!) ?? null);
  const tag = topics.find((t) => areas.some((a) => t.start > a.end && TAG.test(text.slice(a.end, t.start)) && text[t.end] === ")"));
  if (tag) {
    const a = areas.filter((x) => x.end < tag.start).pop()!;
    return out("too-strong", "tag", "It labels the area with one feeling. The area does many jobs.", [{ start: tag.start, end: tag.end }], a, tag);
  }
  const job = verbs.match(WHOLE_JOB);
  // "Fear does not live in the amygdala": the "not" must sit just before the job.
  const denied = (m: RegExpMatchArray) => NOT.test(text.slice(Math.max(0, m.index! - 24), m.index! + m[0].length));
  if (job && denied(job)) return out("fair", "says-not", "It says the area does not have that job to itself.");
  if (job && areas[0].end <= job.index! && !PART_OF.test(text.slice(areas[0].end))) {
    const t = pick((x) => x.start >= job.index! && x.start - job.index! < 90);
    if (t) return out("too-strong", "one-job", "It gives the area one job. Most areas have many.", [{ start: job.index!, end: t.end }], areas[0], t);
  }
  const kept = text.match(KEPT_IN);
  if (kept && denied(kept) && topics.length) return out("fair", "says-not", "It says the area does not have that job to itself.");
  if (kept && !SHARED.test(text) && !(acts.length && acts[0].start < kept.index!)) {
    const t = pick((x) => x.end <= kept.index! && kept.index! - x.end < 30), a = areas.find((x) => x.start > kept.index!);
    if (t && a) return out("too-strong", "one-job", "It gives the area one job. Most areas have many.", [{ start: t.start, end: kept.index! + kept[0].length }], a, t);
  }

  const seat = text.match(SEAT);
  if (seat && !denied(seat) && !SHARED.test(text)) {
    const t = pick((x) => x.start >= seat.index! && x.start - seat.index! - seat[0].length < 20);
    if (t) return out("too-strong", "one-job", "It gives the area one job. Most areas have many.", [{ start: seat.index!, end: t.end }], areas[0], t);
  }

  if (!acts.length) {
    if (!topics.length) {
      if (STRUCTURE.test(text)) return out("not-this-kind", "structure", "It is about the shape, size or health of the brain, not about a feeling or an ability.");
      return state ? out("cant-tell", "no-activity", "It names an area, but not clearly what the area is supposed to do.")
        : out("not-this-kind", "no-feeling", "It names a brain area but not a feeling or a task.");
    }
    const inf = all(INFER, text).find((i) => i.start >= areas[0].end && topics.some((t) => t.start >= i.end && t.start - i.end < 60));
    if (inf && !STRUCTURE.test(text)) return out("cant-tell", "no-activity", "It names an area and a feeling, but never says the area was active.");
    if (areas.some((a) => topics.some((t) => /^\s*(?:and|or|,)\s*$/.test(text.slice(Math.min(a.end, t.end), Math.max(a.start, t.start))))))
      return out("cant-tell", "side-by-side", "It names an area and a feeling, but never says how they are connected.");
    return out("fair", "background", "It says the area is linked to the feeling or takes part in it. It doesn’t read anyone’s mind from a scan.");
  }

  const area = areas[0];
  const act = acts.find((a) => Math.abs(a.start - area.end) < 80) ?? acts[0] ?? area;
  const leapFrom = Math.min(area.start, act.start);
  const seen = Math.max(area.end, Math.min(act.end, area.end + 80));

  // 0. "When your amygdala lights up, you are feeling afraid": the area is the condition, the feeling is the conclusion.
  const comma = text.indexOf(",");
  if (/^\W*(?:when(?:ever)?|if)\b/i.test(text) && comma >= Math.max(area.end, act.end)) {
    const t = pick((x) => x.start > comma), rest = text.slice(comma + 1);
    if (!topics.some((x) => x.end <= comma) && /^\s*(?:then\s+)?(?:you|we|they|he|she|people|someone|the\s+person)(?:['’]re|['’]s)?\b/i.test(rest) && (t || STATE.test(rest)) && !MAYBE.test(rest) && !NOT.test(rest))
      return out("too-strong", "area-so-feeling", "It starts from the area and concludes the feeling. One area can’t show that.", [{ start: comma, end: text.length }], area, t ?? null);
  }

  // 1. "... lit up, so / which means / proving ... FEELING"
  for (const inf of all(INFER, text)) {
    if (inf.start < Math.min(area.end, act.end)) continue;
    const t = pick((x) => x.start >= inf.start);
    const stateAfter = STATE.test(text.slice(inf.end));
    if (!t && !stateAfter) continue;
    // The same thing was tested first ("during the memory task"), so the sentence runs the right way round.
    const first = t && topics.find((x) => x.id === t.id && x.end <= inf.start);
    if (first && WHEN.test(text.slice(0, first.start))) return out("fair", "tested-feeling", "The feeling or task came first and the area was measured. That is what a scan study can show.", [], area, first);
    if (MAYBE.test(text.slice(inf.start))) return out("fair", "hedged", "It offers the feeling as one possibility, not as a fact.", [], area, t ?? null);
    if (!t) return out("too-strong", "area-so-feeling", "It starts from the area and concludes the feeling. One area can’t show that.", [{ start: inf.start, end: text.length }], area, null);
    return out("too-strong", "area-so-feeling", "It starts from the area and concludes the feeling. One area can’t show that.", [{ start: inf.start, end: text.length }], area, t);
  }

  // 2. "They loved it because / : the insula lit up"
  for (const b of all(BACKED_BY, text)) {
    if (b.start > leapFrom) continue;
    const t = pick((x) => x.end <= b.start) ?? (/we\s+know|tell|judging|according|based/i.test(text.slice(b.start, b.end)) ? topics.find((x) => x.end <= leapFrom) : undefined);
    if (!t || WHEN.test(text.slice(0, t.start))) continue;
    return out("too-strong", "feeling-because-area", "It uses the area as the proof of the feeling. One area can’t show that.", [{ start: 0, end: b.end }], area, t);
  }

  const aside = !topics.length && text.match(ASIDE);
  if (aside && aside.index! >= area.end - 1)
    return out("too-strong", "hint", "It names one job beside the area, so the reader makes the leap. The area does many jobs.", [{ start: aside.index!, end: asideEnd(text, aside.index!) }], area, null);

  if (!topics.length) {
    if (STATE.test(text) && !WHEN.test(text)) return out("cant-tell", "unknown-feeling", "I have no study counts for the feeling in this sentence.", [], area, null);
    return out("not-this-kind", "only-activity", "It says which area was active and stops there. No feeling is claimed.", [], area, null);
  }

  // 4. "the insula, which is associated with love, lit up when they heard the phone"
  const beside = all(GLOSS, verbs).filter((g) => topics.some((t) => t.start >= g.start && t.start - g.end < 60));
  const gloss = beside.find((g) => !TAKES_PART.test(text.slice(g.start, g.end)) || isLabel(g));
  if (gloss) {
    const t = pick((x) => x.start >= gloss.start && x.start - gloss.end < 60)!;
    const tested = topics.find((x) => x.id === t.id && (x.end <= gloss.start || x.start > t.end + 25));
    if (tested) return out("fair", "tested-feeling", "The feeling or task came first and the area was measured. That is what a scan study can show.", [], area, tested);
    return out("too-strong", "hint", "It names one feeling beside the area, so the reader makes the leap. The area does many jobs.", [{ start: gloss.start, end: t.end }], area, t);
  }

  // 5. The direction studies test: feeling or task first, or "when they felt X".
  const before = topics.find((t) => t.end <= Math.max(leapFrom, act.start));
  // "The amygdala, which is involved in fear, lit up": the only feeling is in the aside, so nothing was tested first.
  const inAside = (t: Hit) => beside.some((g) => areas[0].end <= g.start && t.start >= g.start && t.start - g.end < 60);
  if (before && topics.every(inAside))
    return out("fair", "background", "It says the area is linked to the feeling or takes part in it. It doesn’t read anyone’s mind from a scan.");
  if (before) return out("fair", "feeling-then-area", "The feeling or task came first and the area was measured. That is what a scan study can show.", [], area, before);
  const after = topics.find((t) => t.start >= seen);
  if (after && WHEN.test(text.slice(Math.min(seen, after.start) - 1, after.end)))
    return out("fair", "area-when-feeling", "It says what people were doing or feeling, then which area was active. That is what a scan study can show.", [], area, after);
  if (after && /\b(?:equals?|is|was|of)\b/i.test(text.slice(seen, after.start)) === false && /\b(?:to|by|for|with)\b/i.test(text.slice(seen, after.start)))
    return out("fair", "area-to-stimulus", "It says what people were shown or doing, then which area was active.", [], area, after);

  if (beside.length)
    return out("fair", "background", "It says the area is linked to the feeling or takes part in it. It doesn’t read anyone’s mind from a scan.");
  return out("cant-tell", "unclear", "It names an area and a feeling, but I can’t tell which one it starts from.");
}
