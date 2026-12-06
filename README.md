# The Exaltation of Inana — interactive reader

An interactive line-by-line reader for *The Exaltation of Inana* (*nin me šar2-ra*), the best-known poem of Enheduana, in English and Russian.

For each of the 154 lines (1–153 and 125a) the reader shows:

- the cuneiform signs, with each sign linked to its morpheme in the transliteration (hover either one to highlight the other);
- the transliteration, with sign indices as subscripts and determinatives as superscripts;
- a word-by-word gloss and a phonemic transcription;
- a translation and a short commentary.

## Layout

The home screen sets 24 of the strongest excerpts from the hymn in small capitals on a 19.5-column grid (`src/assets/data/home.ts`), with nine illustrations as a 3D deck over them. At first only one card shows; the rest sit exactly behind it. The camera orbits 180°: the cards fan out, turn edge-on, then open and scatter into a constellation. The curves are taken frame by frame from the reference animation (`src/components/ImageConstellation.vue`). The deck opens by itself once; after that the reader drives it with the wheel, a horizontal drag, the space bar or the Gather / Scatter button, and can stop or reverse it midway. Open cards drift slowly, and the card under the cursor tilts towards it. While a card is hovered, the other excerpts fade back so its caption and its line stand out. Hovering a card lights up its excerpt and the word it illustrates; clicking a card or an excerpt opens that line. Each illustration belongs to a line that the text or Helle's commentary names (`src/assets/data/images.ts`); the photos come from Wikimedia Commons as 500 px previews recompressed to WebP in `public/img`, with author and license in each card's caption. The "Read the hymn" button takes you to the text.

There are two routes (hash history, `src/router.ts`): `#/` is the home screen, `#/text` the poem, and `#/text/67` opens the poem at line 67. Clicking a card flies its picture to its line, where it rests for a moment and fades (`src/components/CardFlight.vue`). The poem is plain text, with no pictures between lines: one line per row, and a click opens the cuneiform, transliteration, gloss and commentary.

In the text, the open line lives in the address, so a line can be shared or reached with Back. Line numbers mentioned in the commentary are links. ↑ and ↓ (or j and k) move to the neighbouring line, Esc closes it. The bottom of the left column holds the section list and the number of the line in the middle of the screen.

## Source

The cuneiform, transliteration, glosses, translation and commentary are based on Sophus Helle's annotated translation:

> Helle, Sophus. 2022. "The Exaltation of Inana." Available at: <https://enheduana.org/exaltation/>

The commentary in this app is abridged. The Russian version is an unofficial translation of that material. For the full annotated text and further reading, see [enheduana.org](https://enheduana.org/) and Helle's book *Enheduana: The Complete Poems of the World's First Author* (Yale University Press, 2023).

## Data format

Lines live in `src/assets/data/data-en.json` and `src/assets/data/data-ru.json`. Both files share the same cuneiform and transliteration; only the glosses, translation and commentary are localized.

Transliteration conventions:

- `-` joins morphemes of one word, `_` joins the parts of a compound verb;
- a number after a sign is its index (`šar2` → šar₂);
- a determinative goes in parentheses before or after its word: `(d)inana`, `(ĝiš)ma2`, `su-din(mušen)`. `(?)` marks an uncertain reading.

Sign-to-morpheme linking is automatic: each morpheme takes one whitespace-separated group from `sumerian_text`, plus one extra group per determinative. When a word is written with several signs, give the mapping explicitly with `morpheme_to_symbol_indices` (see lines 46 and 133). If the counts don't match, the line is shown without hover linking and a warning is logged in development.

## Development

```sh
npm install
npm run dev
npm run build
```

Built with Vue 3, TypeScript, Vite, vue-i18n and GSAP.
