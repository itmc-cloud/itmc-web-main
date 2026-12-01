# Contributing

How to make changes to the ITMC website safely. Remember: **`dev` is deployed to
https://itmc.cloud automatically**, so all work goes through a branch and a pull request.

## Branches

| Branch | Purpose |
|---|---|
| `dev` | Live site. Never commit to it directly. |
| `feature/<name>` | New pages, sections or features |
| `fix/<name>` | Bug fixes and small corrections |
| `content/<name>` | Text, project or translation updates |
| `docs/<name>` | Documentation only |

```sh
git checkout dev && git pull
git checkout -b content/update-faq
```

## Commits

- Write the subject in the imperative, under ~70 characters: `Add veterinary case study`.
- Explain *why* in the body when it isn't obvious.
- Commit the rebuilt `es/` files together with the English change that caused them.

## Pull requests

1. Push your branch and open a pull request into `dev`.
2. Fill in the pull request template checklist.
3. Review the **Vercel preview link** posted on the pull request.
4. Get an approval, then merge. Merging publishes the site.

## Code conventions

- **HTML:** semantic elements, 4-space indentation, relative links (`about.html`, `img/…`).
  Every image needs `alt` text; decorative SVG icons use `aria-hidden="true"`.
- **CSS:** all styles in `css/style.css`. Use the color and font variables defined in `:root`.
  Add responsive rules to the existing `@media` blocks at the end of the file.
- **JavaScript:** plain JavaScript in `js/functions.js`, no libraries. Each feature checks that its
  elements exist before running, because the same file is loaded on every page.
  User-facing text goes in the `T` object (English and Spanish).
- **Accessibility:** keep keyboard navigation working, keep visible focus styles, and respect
  `prefers-reduced-motion`.

## Spanish pages

Do not edit `es/` by hand. After changing English content:

```sh
python tools/build_es.py build
```

Add any reported missing strings to `i18n/es.json` and build again.

## Content rules

See [docs/CONTENT_GUIDE.md](docs/CONTENT_GUIDE.md) before adding projects, case studies or claims.
