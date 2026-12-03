# Catches log

Every time PHLASMA, a person or a vendor finds something wrong with a design, add one entry to `catches.json`. The Timeline page (URL still /investors/) (`/investors/#catches`) draws the list from that file, so nothing else needs editing.

Add the entry at the top of `entries` (newest first). Fields:

| Field | Required | What it holds |
|---|---|---|
| `id` | yes | short unique slug |
| `date` | yes | `YYYY-MM-DD`, used for sorting |
| `date_label` | no | text to show instead of the date, e.g. `Nov–Dec 2026` |
| `project` | yes | e.g. `Stinger` |
| `mechanism` | yes | the part or mechanism |
| `status` | yes | plain words, e.g. `Fixed in the design`, `Fix tested in analysis, not yet in the design`, `Open, fix in progress`, `Found, reading corrected` |
| `found_by` | yes | the check, solver or person that found it |
| `wrong` | yes | what was wrong, with numbers and their units |
| `changed` | yes | what changed, or what is being tried |
| `basis` | yes | `Calculated`, `Simulated` or `Measured`, with a note if not measured |
| `images` | no | list of `{src, alt, caption}`; a before-and-after heat map where one exists, on black, with no text baked in |
| `link` | no | `{href, label}` |

Rules: say calculated or measured. Never claim something was built or tested unless it was. If a fix is still being tested, say so and update the entry when the result is back.

Check before you push: `python3 -c "import json;json.load(open('catches.json'))"`.
