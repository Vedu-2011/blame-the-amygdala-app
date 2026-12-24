/** More names for the same places and the same feelings, for the lookup only. They never change a count.
 *  A name is here only when the counts really cover it. A word is under a topic only when it means that topic. */

type Words = Record<string, string[]>;

/** Other names for exactly the area that is counted. */
export const SAME: Words = {
  amygdala: ["amygdalar", "amygdaloid complex"],
  hippocampus: ["hippocampal formation"],
  parahippocampal: ["parahippocampus", "parahippocampal gyri", "parahippocampal cortices"],
  insula: ["insular lobe", "insular cortices", "insulas"],
  insula_front: ["anterior insular", "anterior insulae", "anterior insular cortices"],
  insula_back: ["posterior insular", "posterior insulae"],
  acc: ["anterior cingulate gyrus", "anterior cingulate cortices"],
  acc_upper: ["dorsal acc", "dorsal anterior cingulate gyrus"],
  acc_front: ["perigenual anterior cingulate", "rostral acc", "pregenual cingulate", "perigenual cingulate"],
  acc_lower: ["subgenual acc", "subcallosal cingulate", "subgenual anterior cingulate cortex"],
  cingulate_mid: ["midcingulate cortex", "mid cingulate", "middle cingulate cortex"],
  cingulate_back: ["posterior cingulate gyrus", "posterior cingulate cortices"],
  vmpfc: ["ventromedial pfc", "ventromedial prefrontal", "ventral medial prefrontal"],
  dmpfc: ["dorsomedial pfc", "dorsomedial prefrontal", "dorsal medial prefrontal cortex"],
  ofc: ["orbitofrontal cortices", "orbito-frontal cortex", "orbital prefrontal cortex"],
  dlpfc: ["dorsolateral pfc", "dorsolateral prefrontal cortices", "dorso-lateral prefrontal cortex", "dorsal lateral prefrontal cortex", "middle frontal gyrus"],
  broca: ["broca's region", "broca’s region", "broca region", "left ifg", "left inferior frontal cortex", "left inferior frontal", "left inferior frontal gyri", "brocas area"],
  ifg_right: ["right ifg", "right inferior frontal"],
  wernicke: ["wernicke's region", "wernicke’s region", "wernickes area", "left posterior superior temporal gyrus"],
  auditory: ["auditory cortices", "primary auditory cortex", "primary auditory cortices", "auditory area", "auditory areas", "auditory region", "auditory regions", "auditory cortical areas", "auditory cortical regions", "heschl’s gyrus", "heschl's gyri", "hearing cortex"],
  motor: ["motor cortices", "primary motor cortices", "primary motor area", "motor area", "motor areas", "motor region", "motor regions", "motor cortical areas", "precentral gyri", "precentral"],
  sma: ["supplementary motor cortex", "supplementary motor areas", "supplementary motor"],
  somatosensory: ["somatosensory cortices", "primary somatosensory cortex", "somatosensory area", "somatosensory areas", "somatosensory region", "somatosensory regions", "postcentral", "touch cortex"],
  visual_primary: ["visual cortices", "primary visual cortices", "primary visual area", "striate cortex", "calcarine sulcus", "calcarine cortex", "visual area", "visual areas", "visual region", "visual regions", "visual cortical areas", "visual cortical regions", "early visual cortex", "early visual areas"],
  occipital_outer: ["lateral occipital complex", "lateral occipital", "middle occipital", "extrastriate cortex", "extrastriate visual cortex", "extrastriate", "secondary visual cortex", "higher visual cortex", "higher visual areas", "higher-order visual cortex", "higher-order visual areas"],
  fusiform: ["fusiform gyri", "fusiform area"],
  temporal_mid: ["middle temporal gyri", "middle temporal cortex"],
  temporal_sup: ["superior temporal gyri", "superior temporal lobe"],
  angular: ["angular gyri"],
  supramarginal: ["supramarginal gyri", "supramarginal"],
  tpj: ["temporoparietal cortex", "temporo-parietal cortex", "temporoparietal", "temporal-parietal junction", "parietotemporal junction"],
  parietal_sup: ["superior parietal lobe", "superior parietal", "superior parietal lobules"],
  parietal_inf: ["inferior parietal lobe", "inferior parietal", "inferior parietal lobules", "intraparietal"],
  caudate: ["caudate nuclei"],
  pallidum: ["globus pallidum", "pallidal"],
  accumbens: ["nucleus accumbens core", "nucleus accumbens shell", "accumbal", "ventral striatal", "nuclei accumbens"],
  striatum: ["striata", "corpus striatum", "neostriatum"],
  thalamus: ["thalami"],
  hypothalamus: ["hypothalami"],
  vta: ["ventral tegmental"],
  substantia_nigra: ["nigral", "substantia nigra pars compacta"],
  cerebellum: ["cerebella", "cerebellar cortex"],
};

/** Short forms, matched with their capitals. The ones other fields use too also need a brain word nearby. */
export const SHORT: Record<string, RegExp> = {
  visual_primary: /\bV1\b/g, somatosensory: /(?<!\b(?:Fig|Figs|Figure|Figures|Table|Tables|Text|Movie|Video|File|Data|Appendix|and|to)\.?\s)\bS1\b(?!\s+(?:nerve|root|vertebra|dis[ck]))/g,
  auditory: /\bA1\b(?=[^.]*(?:audit|sound|hear|tone))|(?<=(?:audit|sound|hear|tone)[^.]*)\bA1\b/g, motor: /\bM1\b(?!\s+(?:chips?|Macs?|Pro|Max|processors?|macrophages?|receptors?))(?=[^.]*(?:motor|mov))|(?<=(?:motor|mov)[^.]*)\bM1\b/g,
  sma: /(?<!pre-?|\bwith\s)\bSMA\b/gi, occipital_outer: /\bLOC\b(?=[^.]*(?:object|shape|visual|occipital))/g, fusiform: /\bFFA\b/g, accumbens: /\bNAcc?\b/g,
  cingulate_mid: /\bMCC\b/g, acc_upper: /\bdACC\b/g, acc_front: /\b(?:pgACC|rACC)\b/g, acc_lower: /\bsgACC\b/g, dlpfc: /\bDL-?PFC\b/gi, tpj: /\brTPJ\b/g,
  temporal_sup: /\bp?STG\b/g, parietal_inf: /\bIPL\b/g, parietal_sup: /(?<!\bdB\s*)\bSPL\b/g, vta: /\bVTA\b/g, substantia_nigra: /\bSNc\b/g,
};

/** Short forms with a common second meaning: a muscle disease, a fatty acid, a bone in the back. They count only next to a word about the brain, or another place in it. */
export const SHORT_NEEDS_BRAIN = /^(?:S1|SMA|FFA|SPL|IPL|MCC|p?STG|SNc|M1)$/i;
export const BRAIN_WORD = /\b(?:brains?|neuro\w*|neural|neurons?|cort(?:ex|ices|ical)|gyrus|gyri|parietal|midbrain|f?MRI|dopamin\w*|activat\w*|(?:lit|lights?)\s+up|(?:was|were|is|are)\s+(?:(?:more|less|most|also|very)\s+)?active|activity\s+in\s+(?:(?:both|the|left|right)\s+)*(?:S1|M1|SMA|FFA|SPL|IPL|MCC|p?STG)|stimulat(?:ing|ion\s+of|ed)\s+(?:(?:the|left|right)\s+)*(?:S1|M1|SMA|FFA|SPL|IPL|MCC|p?STG)|FFA\b[^.]*\bfaces?)\b/i;
/** The bus company and the sports league. */
export const NOT_BRAIN = /\b(?:bus(?:es)?|transit|riders?|basketball|football|baseball|soccer|tournament|teams?|championship|coach|league)\b/i;

/** A counted name inside a longer one that is a different place: "cingulate motor area", "visual area V4". [the area, the name, what comes before, what comes after] */
export const LONGER: [string, RegExp, RegExp | null, RegExp | null][] = [
  ["motor", /^motor/i, /\b(?:cingulate|supplementary|pre-?supplementary|pre-?motor|secondary|second|higher|frontal|eye)[\s-]+$/i, null],
  ["visual_primary", /^visual/i, /\b(?:secondary|second|higher|higher-order|higher-level|associative|association|other|lateral|ventral|dorsal|motion|parietal|temporal)[\s-]+$/i, /^\s*[,(]?\s*(?:areas?\s+)?(?:h?V[2-8]|MT|MST)\b/],
  ["somatosensory", /^somatosensory/i, /\b(?:secondary|second|associative|association)\s+$/i, null],
  ["temporal_mid", /^middle temporal/i, null, /^\s*[,(]?\s*(?:areas?\b|visual\b|MT\b|V5\b)/],
  ["dlpfc", /^lateral prefrontal/i, /\b(?:ventral|ventro|anterior|rostral|inferior)[\s-]+$/i, null],
  ["part", /^lateral prefrontal/i, /\b(?:ventral|ventro|anterior|rostral|inferior)[\s-]+$/i, null],
  ["cerebellum", /^cerebell/i, null, /^\s+vermis\b/i],
];

/** Smaller places that sit inside an area that is counted. The answer says so. */
export const INSIDE: Words = {
  hippocampus: ["dentate gyrus", "subiculum", "CA1", "CA3"],
  parahippocampal: ["medial entorhinal cortex", "lateral entorhinal cortex", "entorhinal cortex", "entorhinal", "perirhinal cortex", "perirhinal", "parahippocampal place area"],
  hypothalamus: ["lateral hypothalamus", "suprachiasmatic nucleus", "suprachiasmatic nuclei", "suprachiasmatic", "arcuate nucleus", "supraoptic nucleus", "preoptic area", "mammillary bodies"],
  thalamus: ["lateral geniculate nucleus", "lateral geniculate", "medial geniculate body", "medial geniculate nucleus", "medial geniculate", "pulvinar"],
  temporal_sup: ["planum temporale"],
  somatosensory: ["barrel cortex"],
  fusiform: ["visual word form area"],
  cingulate_back: ["retrosplenial cortex", "retrosplenial"],
  cerebellum: ["cerebellar peduncle", "cerebellar peduncles", "purkinje cells", "purkinje cell"],
};

/** Bigger places whose main parts are counted. The answer looks up the parts, and says they are parts. "unclear" ones have parts that do different things, so none is picked. */
export const HOLDS: { words: string[]; parts: string[]; sides?: boolean; unclear?: boolean }[] = [
  { words: ["occipital lobe", "occipital lobes", "occipital cortex", "occipital cortices", "occipital regions", "occipital areas"], parts: ["visual_primary", "occipital_outer"] },
  { words: ["inferior frontal gyrus", "inferior frontal cortex", "inferior frontal gyri", "ventrolateral prefrontal cortex", "ventrolateral prefrontal", "vlpfc", "ventral lateral prefrontal cortex", "ventral lateral prefrontal", "ventro-lateral prefrontal cortex", "pars opercularis", "pars triangularis"], parts: ["broca", "ifg_right"], sides: true },
  { words: ["medial prefrontal cortex", "medial prefrontal cortices", "medial prefrontal", "medial pfc", "mpfc"], parts: ["vmpfc", "dmpfc"] },
  { words: ["cingulate cortex", "cingulate gyrus", "cingulate cortices"], parts: ["acc", "cingulate_mid", "cingulate_back"], unclear: true },
  { words: ["medial temporal lobe", "medial temporal lobes", "medial temporal cortex", "medial temporal areas", "medial temporal regions", "medial temporal"], parts: ["hippocampus", "parahippocampal"] },
  { words: ["anterior temporal lobe", "anterior temporal lobes", "anterior temporal cortex"], parts: ["temporal_pole"] },
  { words: ["posterior parietal cortex", "posterior parietal cortices", "posterior parietal"], parts: ["parietal_sup", "parietal_inf"] },
  { words: ["sensorimotor cortex", "sensorimotor cortices", "sensorimotor areas", "sensorimotor regions"], parts: ["motor", "somatosensory"] },
  { words: ["occipitotemporal cortex", "occipito-temporal cortex", "occipitotemporal area"], parts: ["fusiform", "occipital_outer"] },
  { words: ["midbrain dopamine", "midbrain dopaminergic", "dopaminergic midbrain", "dopamine midbrain"], parts: ["vta", "substantia_nigra"] },
  { words: ["lateral prefrontal cortex", "lateral prefrontal cortices", "lateral prefrontal"], parts: ["dlpfc"] },
];

/** Places with no count at all, and the counted places nearest to them. These never give an answer. They only say what can be looked up instead. */
export const NEAR: { words: string[]; parts: string[]; beside?: boolean }[] = [
  { words: ["prefrontal cortex", "prefrontal cortices", "prefrontal", "pfc", "frontal lobe", "frontal lobes", "frontal cortex", "frontal cortices"], parts: ["dlpfc", "dmpfc", "vmpfc", "ofc"] },
  { words: ["temporal lobe", "temporal lobes", "temporal cortex"], parts: ["temporal_sup", "temporal_mid", "temporal_pole"] },
  { words: ["parietal lobe", "parietal lobes", "parietal cortex", "parietal cortices"], parts: ["parietal_sup", "parietal_inf", "precuneus"] },
  { words: ["basal ganglia"], parts: ["caudate", "putamen", "pallidum"] },
  { words: ["midbrain", "mesencephalon"], parts: ["vta", "substantia_nigra"] },
  { words: ["reward system", "reward systems", "reward circuit", "reward circuits", "reward circuitry", "reward network", "reward networks", "reward pathway", "reward pathways", "reward areas", "reward regions", "pleasure circuit", "pleasure circuits", "pleasure system", "pleasure pathway", "pleasure pathways"], parts: ["accumbens", "vta", "ofc"] },
  { words: ["limbic system"], parts: ["amygdala", "hippocampus"] },
  { words: ["pre-supplementary motor area", "presupplementary motor area", "pre-supplementary motor cortex", "presupplementary motor cortex", "pre-sma"], parts: ["sma"], beside: true },
  { words: ["cerebellar vermis", "vermis", "vestibulo-cerebellum", "vestibulocerebellum"], parts: ["cerebellum"], beside: true },
  { words: ["premotor cortex", "pre-motor cortex", "premotor cortices", "premotor areas", "premotor area", "premotor"], parts: ["motor", "sma"], beside: true },
];
/** More places there are no counts for. A sentence that names one of these is not a riddle to guess at. */
export const MORE_PLACES = /\b(?:locus\s+coeruleus|raphe|thalamocortical|(?:optic\s+)?tectum|olfactory\s+bulbs?|corpus\s+callosum|pons|medulla|spinal\s+cord|subthalamic|(?:visual|motor|somatosensory|middle\s+temporal)\s+(?:areas?|regions?))\b/i;

/** "The visual and auditory cortices": the first name has no "cortex" of its own. */
export const SHARED = /\b(visual|auditory|motor|somatosensory)(?=(?:,\s+[\w-]+){0,2},?\s+(?:and|or)\s+(?:the\s+)?(?:(?:primary|early|sensory|posterior|anterior|superior|inferior|lateral|medial|dorsal|ventral)\s+)?(?:visual|auditory|motor|premotor|somatosensory|parietal|temporal|frontal|prefrontal|olfactory|gustatory|insular)\s+(?:cortex|cortices|areas|regions)\b)/gi;
export const SHARED_AREA: Record<string, string> = { visual: "visual_primary", auditory: "auditory", motor: "motor", somatosensory: "somatosensory" };

/** "Fear circuit": a nickname like "fear center". A reward system or circuit is several places at once, so it is in NEAR and gets no guess. */
export const CIRCUIT = /\b(?:brain(?:['’]s)?\s+)?["“'‘]?(fear)[\s-]+(?:systems?|circuits?|circuitry|networks?|pathways?|areas?|regions?)\b["”'’]?/i;

/** One place described by what it does: "the part of the brain that handles sight". It has to say "brain". */
/** Movement is shared by many places, so there is no guess when the sentence is about one of these. */
export const NOT_MOTOR = /\b(?:parkinson|huntington|tremor|ataxia|dystonia|balance|eye\s+movements?|dopamin)/i;
export const JOB = /\b(?:(?<=\bbrain\s+)(?:parts?|areas?|regions?)|(?:parts?|areas?|regions?)\s+of\s+(?:the|your|our|their)\s+brain)\s+(?:(?:that|which)\s+)?(?:(?:is|are|was|were)\s+)?(?:(?:mainly|mostly|largely)\s+)?(?:responsible\s+for|controls?|controlling|process(?:es|ing)?|handles?|handling|involved\s+in|in\s+charge\s+of|dedicated\s+to|devoted\s+to|(?:helps?|allows?|lets?)\s+(?:us|you|people|them)(?:\s+to)?)\s+((?:[\w-]+\s+)?)([\w-]+)/i;
export const JOB_AREA: [RegExp, string, boolean][] = [
  [/^(?:sight|vision|seeing|see|visual)$/i, "visual_primary", true],
  [/^(?:hearing|hear|sounds?|auditory)$/i, "auditory", true],
  [/^(?:movements?|motions?)$/i, "motor", true],
  [/^touch$/i, "somatosensory", true],
  [/^(?:memory|memories)$/i, "hippocampus", false],
  [/^(?:fear)$/i, "amygdala", false],
  [/^(?:reward|pleasure)$/i, "accumbens", false],
];

/** Everyday and textbook words for each topic, on top of the counted words. */
export const SAY: Words = {
  fear_anxiety: ["danger", "dangers", "dangerous", "fearfulness", "frighten", "frightens"],
  anger: ["aggressor", "angrily", "angrier"],
  sadness: ["unhappy", "unhappiness", "despair", "grieving", "sadly"],
  happiness: ["feel good", "feels good", "feeling good", "feel-good", "laugh", "laughing", "laughter", "pleasurably"],
  love: ["pair bonds", "pair-bonded", "maternal behavior", "maternal behaviour", "maternal care", "parental care", "parenting", "affectionate"],
  sexual: ["libido", "mating", "sexual behavior", "sexual behaviour"],
  emotion: ["mood", "moods", "emotionality"],
  emotion_control: ["regulate emotions", "regulate emotion", "regulating emotions", "regulating emotion", "regulates emotions", "regulation of emotion", "regulation of emotions", "emotional control", "emotion control", "control emotions", "controlling emotions", "controls emotions",
    "control our emotions", "control their emotions", "control your emotions", "regulate our emotions", "regulate their emotions", "regulate your emotions", "manage emotions", "manage our emotions", "manage their emotions", "manage your emotions"],
  pain: ["headache", "headaches", "migraine", "migraines", "aches", "painkiller", "painkillers"],
  reward: ["place preference", "reward-based", "reward-related"],
  addiction: ["addictiveness", "drug abuse", "substance abuse", "substance use", "drug use", "drug seeking", "drugs of abuse", "alcohol use disorder", "alcohol abuse", "smoking", "smoker"],
  empathy: ["empathising", "empathically"],
  theory_of_mind: ["theory of mind", "mentalize", "mentalizes", "mentalise", "thinks about others", "think about others", "thinking about others", "what others think", "what others are thinking", "what other people think", "what other people are thinking", "other people’s thoughts", "other people's thoughts", "other people’s minds", "other people's minds"],
  social: ["sociable", "friendship", "friendships", "making friends", "friends", "social behaviour", "social behavior"],
  trust: ["trustworthily", "cooperates", "cooperated"],
  rejection: ["social isolation", "rejections", "lonelier"],
  decision: ["choose", "chooses", "choosing", "chose", "decision-making", "decision-makers", "making choices"],
  risk: ["risk takers", "risk taker", "risks"],
  self_control: ["inhibiting", "inhibit", "impulses", "impulsively", "self-regulation", "executive function", "executive functions", "executive functioning", "executive control", "willpower", "involved in inhibition", "inhibition of behavior", "inhibition of behaviour", "behavioral inhibition", "behavioural inhibition", "resist temptation", "resisting temptation", "controlling behavior", "controlling behaviour"],
  attention: ["pay attention", "alertness", "concentrate", "concentrating", "us to focus", "you focus", "ability to focus", "able to focus", "hard to focus", "harder to focus", "stay focused", "focus on tasks", "focus on a task", "distraction", "distractions", "attend to", "attentively"],
  working_memory: ["short-term memories", "memory span"],
  memory: ["mental time travel", "remembrance", "memorize", "memorise", "memorized", "memorised", "recalling", "recollections", "forget", "forgets", "forgot", "forgotten", "amnesia"],
  learning: ["learnt", "learner", "conditioning"],
  language: ["speak", "spoke", "speaks", "spoken", "talk", "talks", "grammar", "grammatical", "vocabulary", "bilingual", "bilinguals", "bilingualism", "aphasia", "phonetic", "dyslexia"],
  music: ["sing", "sings", "singing", "singer", "singers", "piano", "violin"],
  hearing: ["hear", "hears", "pitch", "noise", "noises", "audio", "listen", "listens", "listener", "listeners", "tone", "deaf", "deafness", "hearing loss", "ears"],
  vision: ["object recognition", "recognize objects", "recognise objects", "color vision", "colour vision", "sight", "eyesight", "eyes", "blind", "blindness", "retina", "retinal", "sees", "optical illusion", "optical illusions"],
  movement: ["move", "moves", "motion", "motions", "walk", "walking", "walks", "gait", "balance", "posture", "agility", "muscles", "muscle", "locomotion", "grasp", "saccade", "saccades", "running", "tremor", "tremors", "paralysis", "ataxia", "sense of balance", "for balance", "balance and coordination", "keep your balance", "posture", "coordination of movement", "motor coordination", "coordinated movements"],
  touch: ["vibration", "vibrations", "texture", "touches", "whisker", "whiskers"],
  food: ["eat", "eats", "eaten", "feeding", "overeating", "overeat", "meal", "meals", "hungrily", "gustation", "fullness"],
  smell: ["sense of smell", "scent", "scents", "sniff", "sniffing", "odorant", "odorants", "smelling", "aroma", "aromas"],
  sleep: ["narcolepsy", "asleep", "fall asleep", "sleepy", "sleeps", "awake", "wakefulness", "nap", "naps", "nightmares", "nightmare"],
  self: ["sense of self", "self image", "ourselves", "self consciousness", "self identity", "think about yourself", "thinking about yourself"],
  imagination: ["daydreams", "mental image", "mental images", "imagines", "daydreaming", "daydream"],
  lying: ["deceiving", "deceit", "telling lies"],
  numbers: ["number processing", "maths", "number sense", "mathematically"],
  navigation: ["finding your way", "finding our way", "find our way", "find your way", "find their way", "cognitive map", "cognitive maps", "grid cells", "place cells", "spatial map", "spatial maps", "sense of direction", "find their way", "find your way", "find our way", "finding their way", "find its way", "navigates", "navigated", "maze", "mazes", "map of our surroundings", "spatial navigation", "head direction", "spatial cognition", "spatial learning", "place field", "place fields", "landmark", "landmarks", "animals’ locations", "animals' locations", "animal’s location", "animal's location", "location of the animal", "position of the animal", "position of an animal"],
  surprise: ["prediction-error", "prediction errors", "surprises", "unexpected events", "unexpected event", "surprisingly loud"],
  meditation: ["meditate", "meditates", "meditator"],
};

/** The same letters with another meaning. [the word, what comes before it, what comes after it]; one of the two sides has to match. */
export const OTHER_SENSE: [RegExp, RegExp | null, RegExp | null][] = [
  [/^landmarks?$/i, /\b(?:19\d\d|20\d\d)\s+$/, /^\s+(?:[\w-]+\s+)?(?:stud|paper|trial|work|research|case|ruling|discover|finding|report|decision|event|moment|experiment|law|review)/i],
  [/^surpris(?:ed|ing|ingly|e)$/i, /\b(?:(?:researchers?|scientists?|teams?|authors?|neuroscientists|experts|doctors|we|I|they|it)\s+(?:(?:was|were|is|are)\s+)(?:[\w-]+\s+)?|(?:researchers|scientists|team|authors|our|my|everyone)['’]?s?['’]?\s+)$/i, /^\s+(?:(?:new|early)\s+)?(?:findings?|results?|discover\w+|twist|role|number|amount|to\s+(?:find|learn|see|discover))\b|^[,:]/i],
  [/^loved$/i, null, /^\s+ones?\b/i],
  [/^hurt(?:s|ing)?$/i, null, /^\s+(?:the|your|our|their)\s+(?:[\w-]+\s+)?(?:brain|amygdala|hippocamp|insula|striatum|thalamus|hypothalamus|cerebellum|\w*\s?cortex)/i],
  [/^sound(?:s|ed|ing)?$/i, null, /^\s+(?:the|an)\s+alarm/i],
  [/^touch(?:es|ed|ing)?$/i, null, /^\s+(?:up)?on\b/i],
  [/^errors?$/i, null, /^\s+in\s+(?:the|a|this|these)?\s*(?:genes?|DNA|code|copying|data)\b/i],
  [/^reach(?:es|ed|ing)?$/i, null, /^\s+(?:the|a|an|its|their|this|that|every)\s+(?:[\w-]+\s+)?(?:brain|amygdala|hippocamp|insula|striatum|thalamus|hypothalamus|cerebellum|\w*\s?cortex|goal|conclusion|age|peak|level|end|point)/i],
  // Names of places to work and of journals: "University of Reading", "the journal Pain".
  [/^[A-Z]/, /\b(?:Universit(?:y|ies)|Institutes?|Cent(?:er|re)s?|Departments?|Laborator(?:y|ies)|School|Society|College|Foundation|Association|[Jj]ournals?|Division)\s+(?:(?:of|on|for|the|and|&)\s+|[A-Z][\w-]+,?\s+){0,6}$/, /^\s+(?:(?:and|&)\s+)?(?:[A-Z][\w-]+\s+){0,2}(?:Cent(?:er|re)|Institute|Laborator(?:y|ies)|Lab|Foundation|Society|University|Clinic)\b/],
  [/^Singer$/, /[A-Za-z.]\s+$/, null],
  [/^(?:talk|talks|talking|speaks?|spoke|listens?|listening)$/i, null, /^\s+(?:[\w-]+\s+){0,2}(?:to|with)\s+(?:the|its|their|each|one|other|another|many|reporters)\b/i],
  [/^eyes$/i, /\b(?:above|behind|between|near|below|beneath)\s+(?:the|your|our)\s+$/i, null],
  [/^awake$/i, null, /^(?:,|\s+(?:and\s+)?(?:[\w-]+\s+)?(?:monkeys?|mice|mouse|rats?|animals?|rodents?|humans?|patients?|macaques?|subjects?|participants?|primates?|people|surger\w+|craniotom\w+)\b)/i],
  [/^forgets?$/i, /\b(?:don['’]t|not|never|let['’]s)\s+$/i, /^\s+(?:that|about|to)\b/i],
  [/^grasp$/i, /\b(?:a|an|firm|better|full|fully|our|their)\s+$/i, /^\s+(?:how|what|why|that|the\s+(?:idea|concept|meaning|point|importance))\b/i],
  [/^feeding$/i, null, /^\s+(?:(?:[\w-]+\s+)?(?:information|signals?|inputs?|data)\b|into|back)/i],
  [/^word$/i, null, /^\s+["“]?\w+["”]?\s+(?:comes|means|is|refers|derives|was)\b/i],
  [/^sight$/i, /\b(?:first|lose|lost|losing|in|plain)\s+$/i, null],
  [/^smoking$/i, null, /^\s+gun/i],
  [/^pitch$/i, /\bsales\s+$/i, null],
  [/^walks?$/i, null, /^\s+(?:us\s+|you\s+)?through\b/i],
  [/^movements?$/i, null, /^\s+of\s+(?:goods|money|people|ions?|molecules?|water|blood|cells?|proteins?)\b/i],
  [/^inhibition$/i, /(?<!\b(?:linked\s+to|related\s+to|tied\s+to|roles?\s+in|involved\s+in|important\s+for|responsible\s+for|response|behaviou?ral|impulse)\s+)$/i, null],
  // How the pictures or the animals were, not what the sentence is about.
  [/^(?:pleasant|happy|sad)$/i, null, /^\s+(?:(?:or|and|vs\.?|versus)\s+[\w-]+\s+)?(?:pictures?|images?|photos?|photographs?|scenes?|stimul\w+|sounds?|clips?|films?|movies?|words?)\b/i],
  [/^(?:moving|walking|running)$/i, /\b(?:freely|awake|head-fixed)[\s-]+$/i, null],
  [/^talking$/i, null, /^\s+to\s+the\s+(?:same|other|rest)\b/i],
  [/^threats?$/i, /\b(?:under|serious|major)\s+$/i, null],
  [/^learn\w*$/i, /\b(?:machine|deep|supervised|unsupervised|statistical|lessons?|scientists(?: have)?|researchers(?: have)?|you(?:['’]ll| will)|let['’]s)[\s-]+$/i, /^\s+(?:more\b|about\b|that\b|whether\b|if\b|algorithms?\b|a lot\b|how the\b)/i],
  [/^learn(?:ed|t)$/i, /\b(?:we(?: have)?|I(?: have)?)\s+$/i, null],
  [/^inhibit(?!ion$)\w*$/i, null, /^(?!\s+(?:control|(?:their|our|your|an?|the|his|her)?\s*(?:behaviou?rs?|responses?|actions?|impulses?|urges?)))/i],
  [/^(?:words?)$/i, /\b(?:in other|other|key|bold)\s+$/i, /^\s+(?:printed|in bold|for\b|limit|count)/i],
  [/^attention$/i, /\b(?:received|attracted|gained|drawn|garnered|much|little|growing|increasing|considerable|special|particular)\s+$/i, null],
  [/^focused$/i, null, /^\s+(?:on|in)\b/i],
  [/^faces?$/i, /\b(?:in the|on the|the inner|the outer)\s+$/i, /^(?:-to-face|\s+(?:of\b|an?\b|the (?:challenge|problem)|many\b|challenges|difficult|problems|threats))/i],
  [/^depress(?:ion|ions|ed)$/i, /\b(?:long[\s-]term|spreading|synaptic|respiratory)\s+$/i, /^\s+(?:activity|activation|synap|response)/i],
  [/^stress$/i, /\b(?:oxidative|heat|cellular|shear|reticulum|ER|metabolic|mechanical)[\s-]+$/i, null],
  [/^reject\w*$/i, null, /^\s+(?:the\s+)?(?:null|hypothes|idea|notion|theor|claim|paper)/i],
  [/^errors?$/i, /\b(?:standard|sampling|coding|genetic|measurement)\s+$/i, /^\s+(?:bars?|rates?|correction)\b/i],
  [/^sexual\w*$/i, null, /^\s+(?:dimorph|reproduc|differentiat)/i],
  [/^balance$/i, /\b(?:the|a|to|energy|this|delicate|chemical)\s+$/i, /^\s+(?:between|of|the)\b/i],
  [/^muscles?$/i, /\b(?:heart|cardiac|smooth)\s+$/i, /^\s+(?:cells?|fib)/i],
  [/^running$/i, /\b(?:long|up and|by|while)\s+$/i, /^\s+(?:along|through|from|between|across|down|a\b|the\b)/i],
  [/^motions?$/i, /\b(?:in|head)\s+$/i, null],
  [/^moves?$/i, /\b(?:next|to)\s+$/i, /^\s+(?:on\b|forward|away from|to the next|beyond|into|from|through|across|between)/i],
  [/^noises?$/i, /\b(?:background|random|neural|neuronal|synaptic|electrical|signal[\s-]to)[\s-]+$/i, /^\s+(?:ratio|level in the|correlations?)/i],
  [/^tone$/i, /\b(?:muscle|vagal|dopamin\w+|sympathetic|autonomic|emotional)\s+$/i, null],
  [/^touch$/i, /\b(?:in|keep in|get in)\s+$/i, null],
  [/^(?:talks?|speak)$/i, /\b(?:to|cross|cells|neurons|not to)[\s-]+$/i, /^\s+(?:to each other|with each other|about how|titled)/i],
  [/^blind$/i, /\b(?:double|single|was|were)[\s-]+$/i, /^\s+(?:to\b|review|spot)/i],
  [/^impulses$/i, /\b(?:nerve|electrical|neural|neuronal|electric|the|these|send|sends|carry|carries)\s+$/i, null],
  [/^violin$/i, null, /^[\s-]+plots?/i],
  [/^risks$/i, null, /^\s+(?:of|for|associated|factors?)\b/i],
  [/^reading$/i, /\b(?:further|for|keep)\s+$/i, null],
  [/^(?:choose|chose|choosing)$/i, /(?<!\b(?:when|how|if|as|before|after|time)\s+)\b(?:we|I|researchers|scientists|authors)\s+$/i, null],
  [/^conditioning$/i, /\bair[\s-]+$/i, null],
  [/^word$/i, null, /^\s+(?:“|"|for\b|comes)/i],
  [/^(?:fullness|scent)$/i, null, /^\s+of time/i],
];
/** Words that tie a place to what comes next: "responsible for", "plays a role in". */
export const TIED = /\b(?:involved\s+in|responsible\s+for|in\s+charge\s+of|implicated\s+in|engaged\s+in|participates?\s+in|(?:important|essential|critical|crucial|necessary|key|vital|needed|required|specialized|specialised|known|used)\s+(?:for|in|to)|(?:associated|connected|concerned|deals?|dealing|helps?|correlated)\s+with|(?:linked|related|tied|dedicated|devoted|selective|sensitive|responds?|contributes?)\s+to|(?:roles?|part|region|area|cent(?:er|re))\s+(?:in|for)|process(?:es|ing)?|controls?|controlling|regulates?|regulating|governs?|handles?|handling|generates?|supports?|supporting|enables?|encodes?|mediates?|(?:helps?|allows?|lets?)\s+(?:us|you|people|them|to))\b(?:(?!\b(?:when|while|after|before|if|because|during|but|as)\b)[^.;:()–—]){0,45}$/i;
/** "Between the visual cortex and the motor cortex", "signals to the visual cortex": the place is only where something is, or where something goes. */
export const PASSING = /\b(?:(?:is|are|located|lies?|sits?|found|situated)\s+between|next\s+to|near|behind|beside|above|below|beneath|adjacent\s+to|surrounding|via|(?:inputs?|signals?|information|messages|projections?)\s+from|(?:transmits?|sends?|relays?|passes|projects?|projecting|connects?)\b[^.,;:]{0,40}\bto)\s+(?:the\s+)?(?:[\w-]+\s+){0,1}$/i;
/** Two feelings that mostly go together. A sentence with both is not a choice between them. */
export const KIN: string[][] = [["memory", "learning", "working_memory", "navigation"], ["reward", "addiction", "happiness"], ["fear_anxiety", "anxiety", "fear_threat"], ["vision", "faces"], ["hearing", "music"], ["empathy", "social", "theory_of_mind"]];
/** What an area is named for or best known for. "The visual cortex" and "visual" say the same thing twice. */
export const NATIVE: Record<string, string> = { visual_primary: "vision", occipital_outer: "vision", auditory: "hearing", motor: "movement", somatosensory: "touch" };

/** "See" is only seeing when someone sees with it: "helps them see", not "see Figure 2". */
export const SEE = /(?<=\b(?:helps?|lets?|allows?|enables?)\s+(?:us|them|you|people|animals|him|her)\s+(?:to\s+)?|\b(?:ability|able|unable|how\s+we|what\s+(?:we|you|they|people)|things\s+(?:we|you|they)|(?:hear|smell|touch|taste|feel)(?:,)?\s+(?:and|or))\s+(?:to\s+)?)see\b(?!\s+(?:if|whether|how|that|why|fig|table|section|box)\b)/gi;
