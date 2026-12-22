# Getting sheet changes into the game

The Google Sheet "US Gumshoes - State Glossary" is the source for cities, places, facts, treasures and leaders.

1. Download the sheet as an Excel file (.xlsx).
2. From the main folder: `python3 -I tools/sheet_to_json.py path/to/sheet.xlsx` (needs `pip install openpyxl`). This writes `data/sheet.json`, one sheet row per line, so GitHub shows exactly which rows changed.
3. The first time only: `cd tools && npm ci`.
4. `cd tools && npm run build`. This writes `us-data.js` and `us-map.js`.
5. Read the warnings it prints, play a case, then commit.

- Do not edit `us-data.js` or `us-map.js` by hand. The next build replaces them.
- Anything the sheet does not hold is in `authored.mjs`: tours, some sound-it-out spellings, sentences that replace short fact labels, and treasure names that read well in a sentence. A replaced fact is used only while the sheet still has the same short label.
- Keep the row order the same in the Cities, Stolen Treasures and Fact Details tabs. The build stops if they do not match.
- State Destinations rows become bonus stops, except rows whose note starts "Same place" or "Inside a game city". A new or renamed place also needs a picture in `STOP_ART` in `authored.mjs`.
- Not used by the game yet: the cultural facts in the States tab (landmarks and main industry are copied to `us-data.js` but not shown).
