# Working on Fréquence

The app is a single static document in `docs/index.html`. The browser needs no build or server to run it. To change it, edit the files under `src/`, then regenerate the document. Use Node.js 22+ and Python 3 for the checks below. The tools use only their standard libraries.

```sh
node build.mjs
node build.mjs --check
node tests/metrics.cjs
python3 tests/fixtures.py
node tests/importer.cjs
node tests/languages.cjs
node tests/preview.cjs
```

The Python script writes synthetic ZIP and ZIP64 fixtures to `tests/fixtures/`. The final command regenerates the README chart from the demo. When changing the synthetic data, update the sample numbers in each README too.

## Source layout

| Files under `src/` | Purpose |
| --- | --- |
| `shell.html`, `style.css` | Document, controls, responsive layout and print styles |
| `importer.js` | Stream the selected tweet files, parse JSON data, discard duplicate IDs |
| `metrics.js` | Time zone, ISO calendar, elapsed-time records and aggregates |
| `language.js`, `start.js` | Locale selection and startup |
| `dashboard.js` | Import worker, fictional archive, global filters |
| `charts.js`, `records.js`, `controls.js` | Charts, lists, details, help and exports |

Open the document with `?lang=fr`, `?lang=en` or `?lang=zh`. Add `&demo=1` to start with synthetic data. Changing the language never translates imported tweets. JSON keys remain stable across locales.

## Before publishing

Keep personal files outside the repository. Review the staged files, including any screenshots and exports. The only required deployment asset is `docs/index.html`. For GitHub Pages select the default branch and the `/docs` folder. If you change the repository name or host, update the demo links in all README files.
