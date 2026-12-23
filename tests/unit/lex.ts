import type { Lexicon } from "../../src/lib/reader/types";
// Small word lists used until the data repo's own lists arrive.
export const lex: Lexicon = {
  areas: [
    { id: "amygdala", name: "amygdala", words: ["amygdala", "amygdalae"] },
    { id: "insula", name: "insula", words: ["insula", "insular cortex", "anterior insula"] },
    { id: "acc", name: "anterior cingulate", words: ["anterior cingulate cortex", "anterior cingulate"] },
    { id: "hippocampus", name: "hippocampus", words: ["hippocampus"] },
    { id: "nacc", name: "nucleus accumbens", words: ["nucleus accumbens", "ventral striatum"] },
  ],
  topics: [
    { id: "fear", name: "fear", words: ["fear", "fearful", "afraid", "scared", "threat"] },
    { id: "love", name: "love", words: ["love", "loved", "loves", "compassion"] },
    { id: "disgust", name: "disgust", words: ["disgust", "disgusted"] },
    { id: "pain", name: "pain", words: ["pain", "painful"] },
    { id: "memory", name: "memory", words: ["memory", "remembering", "remember"] },
    { id: "reward", name: "reward", words: ["reward", "pleasure", "winning money", "winning"] },
  ],
};
