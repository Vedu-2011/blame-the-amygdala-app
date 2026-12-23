# Plan written before any result
Written Wed Dec 23 2026, 7:10 AM PT, by the AI builder (Claude Code) for the student. The git history shows this file was committed before the counts, the model and the sentence test were run.

## 0. What was already known
A rough trial was run earlier the same day by another AI session, and I read its numbers (for example, "79% of studies with the amygdala lit up mention no fear word", and 43.6% for its topic model). So this plan is **not blind to the direction of the answer**. What is new here, and fixed before running: the area centers, the word lists, the held-out split, the baselines and the win rules. Before writing this I looked at how often words appear in the data, and at the size of the split. I did not look at any area-by-topic count or model score made with these definitions.

One mistake in the trial is already known. The data stores "working memory" as one phrase and does **not** also count it as "memory". Only 7% of studies with "working memory" in the title have a count for "memory" alone. The trial matched a short list of phrases, so it missed mentions. Section 3 fixes this. I expect it to lower the 79%.

## 1. Data
NeuroQuery data, commit 4580f86267fb7c14ac1f601e298cbed898d79f2d of github.com/neuroquery/neuroquery_data, BSD-3-Clause (licence text in raw/NEUROQUERY-LICENSE.txt). 13,459 studies, 469,260 reported points. Described in Dockès et al. 2020, eLife 9:e53385. Studies are published, group-level results. All 13,459 stay in every count, including 93 with no abstract words.

## 2. "Lit up"
A study lit up an area if it reports at least one point within the stated distance of any of that area's centers, left or right. Distances: 6, 8, 10 and 12 mm. **8 mm is the main one; the other three are always shown as the range.**

Centers come from a rule, not from picking spots: the atlas voxel nearest the average position of the region, left and right separately (scripts/build_areas.py). The atlas is AAL3 (Rolls et al. 2020, NeuroImage 206:116189). Two exceptions, named in the table: the hypothalamus and the temporoparietal junction. Three joined areas (insula, anterior cingulate, striatum) use all the centers of their parts.

## 3. "Mentions"
A study mentions a topic if its title or abstract holds any word on that topic's list. Words are matched whole, including inside NeuroQuery's longer phrases. Phrases that name a place in the brain ("motor cortex", "attention network") do not count. A mention does not mean the study was about it.

## 4. Counts
For every area, topic and distance: studies that lit up the area, studies that mention the topic, both, the share among lit-up studies and the share among all 13,459. Intervals are 95% Wilson. "Times as common" is the first share divided by the second.
**Headline:** of the studies where the amygdala lit up (8 mm), the share that mention none of the words for *fear, threat or anxiety*. I use this wide list, not the narrow one, because it is kinder to the claim being checked. The app must show the "times as common" number beside it.

## 5. The topic model
- **Task:** from a study's points alone, name its topic out of 8: fear, pain, reward, memory, language, movement, vision, social. Word lists: model_topics in config/topics.json. Only studies that mention exactly one of the 8 are used.
- **Held-out split:** 25% of studies, picked by a hash of the title (scripts/common.py, heldout). 3,373 held out, 10,086 not. This is a different split from the trial's.
- **Inputs:** a smooth map of the study's points on a regular grid. No words, titles or point counts are given to the model.
- **Model:** multinomial logistic regression. Grid spacing (10 or 12 mm), blur (6, 9 or 12 mm) and strength of the penalty are chosen by 5-fold cross-validation inside the training studies only.
- **Scored once** on the held-out studies. If a bug forces a second scoring, RESULTS.md will say so and give both.
- **Baselines:** (a) always say the most common training topic. (b) One named area: from an area that lit up at 8 mm, say the most common training topic for that area. If several lit up, (b1) average over them, as if one were picked at random, and (b2) use the one whose training studies agree most. Joined areas are left out of this.
- **Win:** the 95% interval of the paired difference (10,000 resamples of studies) is above zero against (a) on all held-out one-topic studies, and against both (b1) and (b2) on those where a named area lit up. Anything less is reported as not a win.
- Also reported: right-answer rate for each topic, the average of those eight, and what the model confuses.

## 6. The sentence test
- **80 real sentences** from public pages, each with its link. Short quotes only.
- **How they are picked:** pages come from web searches for brain areas and feelings. A script pulls every sentence that names a brain area. I label them in a random order until the groups are filled: 27 too strong, 27 fair, 26 neither. At most 3 sentences from one page.
- **Too strong:** says or clearly implies that activity in an area shows what someone feels, thinks or wants; or that an area is *the* place for one feeling or ability ("the brain's fear center").
- **Fair:** links an area and a feeling or ability, running from the feeling or task to the activity ("fear pictures raised activity in the amygdala"), or saying the area is one part of it ("involved in", "plays a role in").
- **Neither:** names an area but makes no claim linking its activity or job to a feeling or ability.
- **Who labels:** me, the AI builder, before any reader sees them. A second AI session labels them again without seeing my labels, and the agreement is reported. No expert labelled them, and the student has not checked them yet.
- **Split:** 40 open for building, 40 sealed, by a hash within each group. The sealed 40 are used for one final score.
- **Baseline:** flag as too strong any sentence that names both an area and a feeling or ability from our topic lists.
- **Main score:** how many of the 40 get the right one of the three labels, reader against baseline (the baseline says "too strong" or "neither"). Also misses and wrong flags for "too strong". "Can't tell" counts as not right, and is reported on its own.
- **Win:** the 95% interval of the paired difference is above zero. With 40 sentences it will be wide, and the report must say so.

## 7. Limits that go beside the numbers
Researchers choose what to study, so these are shares of published studies, not of brain activity. The points were pulled from papers by software. The data repository is archived, so it holds no recent studies. Area centers are single spots standing in for whole regions. Studies that report more points light up more areas.

## 8. Tables
### Areas

| Area | Centers (x, y, z in mm, MNI) | Source |
|---|---|---|
| amygdala | (-24, -2, -18) · (28, 0, -18) | AAL3 Amygdala |
| hippocampus | (-26, -22, -12) · (28, -20, -12) | AAL3 Hippocampus |
| parahippocampal gyrus | (-20, -18, -22) · (24, -16, -22) | AAL3 ParaHippocampal |
| front insula | (-34, 16, -2) · (38, 16, -4) | AAL3 Insula, front half (split at its average y) |
| back insula | (-38, -8, 6) · (40, -8, 6) | AAL3 Insula, back half |
| upper front cingulate | (-4, 26, 24) · (8, 28, 22) | AAL3 ACC_sup |
| front cingulate | (-4, 44, 8) · (8, 44, 12) | AAL3 ACC_pre |
| lower front cingulate | (-4, 30, -6) · (6, 32, -4) | AAL3 ACC_sub |
| middle cingulate | (-6, -16, 40) · (8, -10, 38) | AAL3 Cingulate_Mid |
| back cingulate | (-6, -44, 24) · (8, -44, 20) | AAL3 Cingulate_Post |
| precuneus | (-8, -58, 46) · (10, -58, 42) | AAL3 Precuneus |
| lower middle prefrontal cortex | (-6, 52, -8) · (8, 50, -8) | AAL3 Frontal_Med_Orb |
| upper middle prefrontal cortex | (-6, 48, 30) · (8, 50, 28) | AAL3 Frontal_Sup_Medial |
| orbitofrontal cortex | (-24, 34, -18) · (28, 38, -18) | AAL3 OFCmed+OFCant+OFCpost+OFClat |
| upper outer prefrontal cortex | (-36, 32, 30) · (38, 32, 30) | AAL3 Frontal_Mid_2 |
| Broca's area | (-48, 12, 18) · (-46, 28, 12) | AAL3 left Frontal_Inf_Oper and left Frontal_Inf_Tri (two centers) |
| right inferior frontal gyrus | (50, 14, 20) · (50, 28, 12) | AAL3 right Frontal_Inf_Oper and right Frontal_Inf_Tri (two centers) |
| Wernicke's area | (-54, -36, 14) | AAL3 left Temporal_Sup, back half |
| hearing cortex | (-42, -20, 8) · (46, -18, 10) | AAL3 Heschl |
| motor cortex | (-38, -6, 50) · (42, -10, 50) | AAL3 Precentral |
| supplementary motor area | (-6, 4, 60) · (8, -2, 60) | AAL3 Supp_Motor_Area |
| touch cortex | (-42, -24, 48) · (42, -26, 52) | AAL3 Postcentral |
| primary visual cortex | (-8, -80, 6) · (16, -74, 8) | AAL3 Calcarine |
| outer visual cortex | (-32, -82, 14) · (38, -80, 18) | AAL3 Occipital_Mid |
| fusiform gyrus | (-32, -42, -22) · (34, -40, -22) | AAL3 Fusiform |
| temporal pole | (-38, 14, -26) · (46, 14, -26) | AAL3 Temporal_Pole_Sup+Temporal_Pole_Mid |
| middle temporal gyrus | (-56, -34, -4) · (58, -38, -2) | AAL3 Temporal_Mid |
| superior temporal gyrus | (-54, -22, 6) · (58, -24, 6) | AAL3 Temporal_Sup |
| angular gyrus | (-44, -62, 34) · (46, -62, 38) | AAL3 Angular |
| supramarginal gyrus | (-56, -34, 30) · (58, -32, 34) | AAL3 SupraMarginal |
| temporoparietal junction | (-52, -58, 25) · (54, -52, 23) | Dufour et al. 2013, PLoS ONE 8(9):e75468, https://doi.org/10.1371/journal.pone.0075468 (centers of the left and right TPJ search regions for a false-belief task) |
| superior parietal lobule | (-24, -60, 58) · (26, -60, 60) | AAL3 Parietal_Sup |
| inferior parietal lobule | (-44, -48, 46) · (46, -48, 48) | AAL3 Parietal_Inf |
| caudate | (-12, 10, 10) · (16, 10, 10) | AAL3 Caudate |
| putamen | (-24, 2, 2) · (28, 4, 2) | AAL3 Putamen |
| pallidum | (-18, -2, -2) · (20, -2, -2) | AAL3 Pallidum |
| nucleus accumbens | (-8, 12, -8) · (10, 12, -8) | AAL3 N_Acc |
| thalamus | (-12, -18, 6) · (12, -18, 6) | AAL3 all Thal_ parts joined |
| hypothalamus | (-4, -4, -9) · (5, -4, -9) | Pauli, Nili & Tyszka 2018, Scientific Data 5:180063 (CIT168 atlas), HTH |
| ventral tegmental area | (-2, -20, -18) · (4, -20, -16) | AAL3 VTA |
| substantia nigra | (-8, -16, -14) · (10, -16, -14) | AAL3 SN_pc+SN_pr |
| cerebellum | (-14, -44, -18) · (18, -44, -20) · (-22, -60, -24) · (26, -60, -24) · (-36, -68, -30) · (38, -68, -30) · (-26, -56, -50) · (26, -58, -50) | AAL3 Cerebellum_4_5, 6, Crus1 and 8 (eight centers; the cerebellum is large) |
| insula | (-34, 16, -2) · (38, 16, -4) · (-38, -8, 6) · (40, -8, 6) | All centers of: insula_front, insula_back |
| anterior cingulate cortex | (-4, 26, 24) · (8, 28, 22) · (-4, 44, 8) · (8, 44, 12) · (-4, 30, -6) · (6, 32, -4) | All centers of: acc_upper, acc_front, acc_lower |
| striatum | (-12, 10, 10) · (16, 10, 10) · (-24, 2, 2) · (28, 4, 2) · (-8, 12, -8) · (10, 12, -8) | All centers of: caudate, putamen, accumbens |

### Topics

| Topic | Words |
|---|---|
| fear or threat | afraid, fear, feared, fearful, fearfully, fears, frightened, frightening, horror, phobia, phobias, phobic, scared, scary, terror, threat, threaten, threatened, threatening, threats |
| fear, threat or anxiety | afraid, anxieties, anxiety, anxious, anxiously, aversive, fear, feared, fearful, fearfully, fears, frightened, frightening, horror, panic, phobia, phobias, phobic, scared, scary, terror, threat, threaten, threatened, threatening, threats, worries, worry, worrying |
| anxiety | anxieties, anxiety, anxious, anxiously, worries, worry, worrying |
| anger or aggression | aggression, aggressive, aggressively, aggressiveness, anger, angered, angry, hostile, hostility, rage, violence, violent |
| disgust | disgust, disgusted, disgusting |
| sadness or depression | bereaved, bereavement, depressed, depression, depressions, depressive, grief, sad, sadness |
| happiness or pleasure | enjoy, enjoyable, enjoyed, enjoyment, euphoria, happier, happiness, happy, joy, joyful, pleasant, pleasantness, pleasurable, pleasure |
| love or attachment | affection, affections, attachment, caregiving, compassion, compassionate, love, loved, loving, maternal love, pair bond, pair bonding, romantic, romantically |
| sexual desire | erotic, lust, orgasm, sexual, sexual desire, sexuality, sexually |
| emotion | affective, emotion, emotional, emotionally, emotions, feeling, feelings, negative affect, positive affect |
| controlling emotion | affect regulation, cognitive reappraisal, emotion regulation, emotional regulation, reappraisal, reappraise, suppress emotion |
| stress | cortisol, stress, stressed, stressful, stressor, stressors |
| pain | analgesia, analgesic, hyperalgesia, nociception, nociceptive, noxious, pain, painful, painfully, pains |
| reward | incentive, incentives, reinforcement, reinforcer, reinforcers, reward, rewarded, rewarding, rewards |
| money | economic, financial, monetary, money |
| addiction or craving | addicted, addiction, addictions, addictive, addicts, alcohol dependence, alcoholics, alcoholism, cocaine, crave, craving, cravings, drug dependence, gamblers, gambling, heroin, nicotine, smokers, substance dependence |
| empathy | empathetic, empathic, empathize, empathizing, empathy |
| other people | false belief, interpersonal, mental states, mentalising, mentalization, mentalizing, social, socially, theory mind |
| reading other minds | false belief, false beliefs, mental states, mentalising, mentalization, mentalizing, perspective taking, theory mind |
| trust or cooperation | cooperate, cooperating, cooperation, cooperative, trust, trusting, trustworthiness, trustworthy |
| rejection or loneliness | cyberball, loneliness, lonely, ostracism, rejected, rejection, social exclusion, social pain, social rejection |
| right and wrong | fairness, guilt, guilty, moral, morality, morally, shame, unfair, unfairness |
| making decisions | choice, choices, deciding, decision, decision making, decisions |
| taking risks | gamble, gambles, gambling, risk averse, risk aversion, risk seeking, risk taking, risky |
| self-control | cognitive control, impulse control, impulsive, impulsiveness, impulsivity, inhibition, inhibitory, inhibitory control, response inhibition, self control |
| attention | attending, attention, attentional, attentive, vigilance |
| working memory | memory load, n back, short term memory, verbal working, working memory |
| memory | autobiographical, episodic, forgetting, memories, memory, mnemonic, recall, recognition memory, recollection, remember, remembered, remembering |
| learning | learn, learned, learners, learning, learns |
| language | language, languages, lexical, linguistic, noun, nouns, phonological, reading, semantic, semantics, sentence, sentences, speech, syntactic, syntax, verb, verbal fluency, verbs, words |
| music | melodic, melodies, melody, music, musical, musician, musicians |
| hearing | acoustic, auditory, hearing, listening, sound, sounds, tones |
| seeing | seeing, viewing, vision, visual, visually |
| faces | face, faces, facial |
| movement | finger, fingers, grasping, hand movements, motor, movement, movements, reaching, tapping |
| touch | somatosensory, tactile, touch, touched, touching, vibrotactile |
| food or hunger | appetite, eating, flavor, flavour, food, foods, gustatory, hunger, hungry, satiety, taste, tastes, tasting |
| smell | odor, odors, odour, odours, olfaction, olfactory, smell, smells |
| sleep | dream, dreaming, dreams, insomnia, sleep, sleepiness, sleeping |
| thinking about yourself | introspection, self awareness, self concept, self esteem, self evaluation, self knowledge, self perception, self referential, self reflection, self related, self relevant |
| imagination or creativity | creative, creatively, creativity, imagery, imagination, imaginative, imagine, imagined, imagining |
| lying | deceive, deception, deceptive, dishonest, dishonesty, honesty, liars, lie detection |
| numbers and math | arithmetic, calculation, calculations, math, mathematical, mathematics, numerical, numerosity |
| finding your way | navigate, navigating, navigation, navigational, route, routes, wayfinding |
| mistakes or surprise | error, errors, mistake, mistakes, surprise, surprised, surprising |
| meditation or mindfulness | meditating, meditation, meditative, meditators, mindful, mindfulness |

## 9. Notes added after the results (Dec 23, 2026)
Nothing above was changed. An independent recount found three things that were in the committed code or config but not spelled out here:
- The split hashes the text `amygdala-heldout-v1|` plus the cleaned title. See `heldout` and `norm` in `scripts/common.py`.
- The value at each grid spot is 1 - exp(-sum over points of exp(-distance² / (2 × blur²))).
- The words that mark a phrase as a place are `skip_phrases_with` in `config/topics.json`.

Added Dec 23, 2026, before the sealed sentences were scored:
- I checked whether the app's code contains any sealed sentence. One does (`87e97066c5`, the well-known "love your iPhone" line). The app's builder picked it independently as the home-page example and as a test, so the reader was built with it.
- The main score stays all 40, as planned. The score on the other 39 is reported beside it.
- The reader scored is commit 05049d9 of the app repo, bundled with esbuild.

Added Dec 23, 2026, about the 469,260 points in section 1:
- 469,260 is the number of rows in the released coordinates file. The paper counts 418,772 locations ([Dockès et al. 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7164961/)).
- 51,060 of those rows repeat a point already listed for the same study. Without them 418,200 are left. That is close to the paper's count but not equal, and I don't know what explains the rest.
- Repeats can't change the counts, because a study either has a point near an area or it doesn't. To see if they change the model, I took them out, trained again with the same script and settings, and scored it on the same 1,459 studies: 44.0% (642 right) against 43.9% (641 right). The score in the results is still the first one. This is `checks/no_repeats.py`.
