# ITMC Website

Static marketing site for ITMC Software Consulting.

## Structure

- `index.html` – home page (about, solutions, consulting, approach, quality, work, industries, FAQ, contact)
- `services.html` – detailed services page (six service areas)
- `css/style.css` – all styles; brand colors are defined as variables at the top
- `js/functions.js` – mobile menu, project filter, approach cycle, services side menu, footer year, project brief form
- `img/` – logo files
- `doc/` – source content for services and projects

## Run locally

No build step. Open `index.html` in a browser, or serve the folder:

```sh
npx serve .
```

## Contact form

The "project brief" form does not send anything to a server. It builds an email
draft addressed to `info@itmc.cloud` and opens the visitor's email app. To change
the address, update `CONTACT_EMAIL` in `js/functions.js` and the `mailto:` links
in `index.html`.
