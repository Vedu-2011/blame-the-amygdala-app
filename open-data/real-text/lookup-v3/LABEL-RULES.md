# How to label
Each line of the list is an id, a tab, and one sentence from a public page. Each sentence ties some place in the brain to a feeling, sense, thought, ability or behaviour. Judge only by the words of the sentence and general knowledge.

Give each sentence:
- **areas**: the ids of the listed brain areas that the sentence ties to the feeling or ability.
  - A smaller part of a listed area counts as that area. If the list has both a whole and its part, give the one the sentence means.
  - If the place is bigger than any listed area, vague, or not on the list, give `[]`.
  - If it could equally mean two or more listed areas, give all of them.
  - For a nickname such as "the X center", give the area it is most often used for. If there is no usual one, give `[]`.
  - Leave out areas that are only mentioned and not tied to it.
- **main**: the id of the one listed topic that best fits what the sentence ties to those areas. `null` if none fits.
- **also**: ids of other listed topics the sentence ties to those areas too, or that fit about as well as the main one. `[]` if none. Don't add topics that are only nearby in meaning, or words that are in the sentence for another reason.

If `areas` is `[]`, still give `main` and `also` for the place the sentence does talk about.
