/** Everyday words that news stories use for a topic but study abstracts rarely do. They only help the
 *  reader recognise a sentence. They never change a count. */
export const EVERYDAY: Record<string, string[]> = {
  fear_anxiety: ["fears", "scare", "scares", "terrified", "terrifying", "fright", "dread", "panicked", "fearing", "panicking"],
  anxiety: ["nervous", "nervousness"],
  anger: ["furious", "fury", "outrage", "outraged", "mad at"],
  disgust: ["disgusts", "revulsion", "repulsed", "grossed out"],
  sadness: ["heartbreak", "heartbroken", "sorrow", "sadder"],
  happiness: ["enjoys", "enjoying", "happily", "delight", "delighted", "bliss", "pleasures", "thrilled", "thrill"],
  love: ["loves", "in love", "adore", "adores", "adored", "romance", "bonding", "fall in love", "falling in love"],
  sexual: ["sexual arousal", "turned on by", "sex"],
  pain: ["hurt", "hurts", "hurting", "agony", "ache"],
  reward: ["winning", "won money", "winning money", "treat", "treats"],
  addiction: ["addict", "addicting", "craved", "craves", "hooked", "hooked on"],
  empathy: ["empathetically", "empathise", "sympathy"],
  trust: ["trusted", "trusts"],
  rejection: ["left out", "felt excluded", "feeling excluded", "being excluded", "socially excluded", "heartbreak"],
  lying: ["lie", "lies", "lied", "lying", "liar"],
  memory: ["remembers", "nostalgia", "nostalgic", "memorizing", "memorising"],
  attention: ["focused", "paying attention", "distracted"],
  stress: ["stressing", "burnout"],
  moral: ["guilt-ridden", "ashamed", "immoral"],
  music: ["song", "songs"],
  decision: ["decide", "decided", "decides"],
  faces: ["face", "faces"],
  language: ["talking", "speaking"],
  movement: ["moving", "tapped"],
  smell: ["smelled", "smelling", "smelt"],
  hearing: ["heard", "listened"],
  food: ["ate", "hungrier", "snack", "snacks"],
};
/** States of mind come before things people were shown, when a sentence has both. */
export const FEELINGS = new Set(["fear_anxiety", "anxiety", "anger", "disgust", "sadness", "happiness", "love", "sexual", "emotion", "stress",
  "pain", "reward", "addiction", "empathy", "trust", "rejection", "moral", "lying", "memory", "surprise", "attention"]);
