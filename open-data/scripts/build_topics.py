"""Topic word lists. A study MENTIONS a topic if its title or abstract contains any listed word or phrase.
Matching is on whole words inside NeuroQuery's own phrases, because that data counts "working memory"
as one phrase and not as "memory" (see docs/PREREG.md section 3). Writes config/topics.json."""
import json
T=[ # id, label used in sentences, words
('fear_threat','fear or threat','fear|fears|feared|fearful|fearfully|frightening|frightened|threat|threats|threatening|threatened|threaten|phobia|phobias|phobic|terror|horror|scared|scary|afraid'),
('fear_anxiety','fear, threat or anxiety','@fear_threat|@anxiety|panic|aversive'),
('anxiety','anxiety','anxiety|anxieties|anxious|anxiously|worry|worrying|worries'),
('anger','anger or aggression','anger|angry|angered|aggression|aggressive|aggressiveness|aggressively|rage|hostility|hostile|violent|violence'),
('disgust','disgust','disgust|disgusted|disgusting'),
('sadness','sadness or depression','sad|sadness|grief|bereaved|bereavement|depression|depressive|depressed|depressions'),
('happiness','happiness or pleasure','happy|happiness|happier|joy|joyful|pleasure|pleasurable|pleasant|pleasantness|enjoyment|enjoyable|enjoy|enjoyed|euphoria'),
('love','love or attachment','love|loved|loving|romantic|romantically|attachment|affection|affections|compassion|compassionate|pair bond|pair bonding|maternal love|caregiving'),
('sexual','sexual desire','sexual|sexually|sexuality|erotic|sexual desire|lust|orgasm'),
('emotion','emotion','emotion|emotions|emotional|emotionally|affective|negative affect|positive affect|feelings|feeling'),
('emotion_control','controlling emotion','emotion regulation|emotional regulation|reappraisal|reappraise|cognitive reappraisal|suppress emotion|affect regulation'),
('stress','stress','stress|stressor|stressors|stressful|stressed|cortisol'),
('pain','pain','pain|pains|painful|painfully|nociceptive|nociception|analgesia|analgesic|noxious|hyperalgesia'),
('reward','reward','reward|rewards|rewarding|rewarded|incentive|incentives|reinforcer|reinforcers|reinforcement'),
('money','money','money|monetary|financial|economic'),
('addiction','addiction or craving','addiction|addictions|addicted|addictive|addicts|craving|cravings|crave|cocaine|heroin|nicotine|smokers|alcoholics|alcoholism|alcohol dependence|drug dependence|substance dependence|gambling|gamblers'),
('empathy','empathy','empathy|empathic|empathetic|empathize|empathizing'),
('social','other people','social|socially|theory mind|mentalizing|mentalising|mentalization|interpersonal|mental states|false belief'),
('theory_of_mind','reading other minds','theory mind|mentalizing|mentalising|mentalization|mental states|false belief|false beliefs|perspective taking'),
('trust','trust or cooperation','trust|trustworthy|trustworthiness|trusting|cooperation|cooperative|cooperate|cooperating'),
('rejection','rejection or loneliness','social rejection|rejection|rejected|social exclusion|ostracism|loneliness|lonely|social pain|cyberball'),
('moral','right and wrong','moral|morality|morally|guilt|guilty|shame|fairness|unfair|unfairness'),
('decision','making decisions','decision|decisions|decision making|choice|choices|deciding'),
('risk','taking risks','risk taking|risky|risk seeking|risk aversion|risk averse|gamble|gambles|gambling'),
('self_control','self-control','inhibition|inhibitory|response inhibition|self control|impulsivity|impulsive|impulsiveness|impulse control|cognitive control|inhibitory control'),
('attention','attention','attention|attentional|attentive|attending|vigilance'),
('working_memory','working memory','working memory|short term memory|n back|verbal working|memory load'),
('memory','memory','memory|memories|remember|remembering|remembered|recall|recollection|recognition memory|forgetting|episodic|autobiographical|mnemonic'),
('learning','learning','learning|learned|learn|learns|learners'),
('language','language','language|languages|linguistic|speech|semantic|semantics|sentence|sentences|reading|syntactic|syntax|phonological|lexical|verbal fluency|verb|verbs|noun|nouns|words'),
('music','music','music|musical|musicians|musician|melody|melodies|melodic'),
('hearing','hearing','auditory|sound|sounds|tones|hearing|listening|acoustic'),
('vision','seeing','visual|visually|vision|seeing|viewing'),
('faces','faces','face|faces|facial'),
('movement','movement','motor|movement|movements|finger|fingers|hand movements|tapping|grasping|reaching'),
('touch','touch','touch|touched|touching|tactile|somatosensory|vibrotactile'),
('food','food or hunger','food|foods|taste|tastes|tasting|gustatory|hunger|hungry|appetite|eating|satiety|flavor|flavour'),
('smell','smell','smell|smells|olfactory|olfaction|odor|odors|odour|odours'),
('sleep','sleep','sleep|sleeping|sleepiness|insomnia|dream|dreams|dreaming'),
('self','thinking about yourself','self referential|self reflection|self related|self relevant|self awareness|self esteem|self concept|self evaluation|introspection|self perception|self knowledge'),
('imagination','imagination or creativity','imagination|imagined|imagine|imagining|imaginative|imagery|creativity|creative|creatively'),
('lying','lying','deception|deceptive|deceive|lie detection|liars|dishonest|dishonesty|honesty'),
('numbers','numbers and math','arithmetic|mathematical|mathematics|math|numerical|numerosity|calculation|calculations'),
('navigation','finding your way','navigation|navigate|navigating|navigational|wayfinding|route|routes'),
('surprise','mistakes or surprise','surprise|surprising|surprised|error|errors|mistake|mistakes'),
('meditation','meditation or mindfulness','meditation|meditators|meditative|meditating|mindfulness|mindful'),
]
raw={i:w.split('|') for i,_,w in T}; res={}
for i,l,_ in T:
    w=[]
    for x in raw[i]: w+=raw[x[1:]] if x[0]=='@' else [x]
    res[i]=dict(id=i,label=l,words=sorted(set(w)))
ANAT='cortex|cortices|cortical|area|areas|region|regions|gyrus|network|networks|strip|fusiform|bulb|tract|sulcus'.split('|')
MODEL=dict(fear=['fear_anxiety'],pain=['pain'],reward=['reward'],memory=['memory','working_memory'],language=['language'],movement=['movement'],vision=['vision'],social=['social'])
json.dump(dict(skip_phrases_with=ANAT,topics=list(res.values()),model_topics=MODEL),open('config/topics.json','w'),indent=1)
print(len(res))
