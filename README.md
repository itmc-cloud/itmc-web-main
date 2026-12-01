# ITMC Website

Static marketing site for ITMC Software Consulting.

## Structure

- `index.html` – home: overview, solutions, approach, featured work, industries
- `about.html` – what is ITMC, our story, values, quality assurance
- `services.html` – six service areas, consulting detail, engagement models, technology
- `work.html` – all projects with filters
- `contact.html` – project brief form, email and WhatsApp, FAQ
- `qa.html` – QA as a Service
- `case-*.html` – case studies (laboratory system, custom ERP, earthquake detection network)
- `es/` – Spanish version of every page (generated, do not edit by hand)
- `i18n/es.json` – English to Spanish translations used to build `es/`
- `tools/build_es.py` – builds the Spanish pages
- `css/style.css` – all styles; brand colors are variables at the top
- `js/functions.js` – menu, WhatsApp setup, project filter, approach cycle, services side menu, contact form
- `img/` – logo files
- `doc/` – source content for services and projects

Header, footer and WhatsApp button are repeated in each page; update all five when changing them.

## Run locally

No build step. Open `index.html` in a browser, or serve the folder:

```sh
npx serve .
```

## Spanish version

The Spanish pages in `es/` are generated from the English pages. After changing any English page:

```sh
python tools/build_es.py build
```

The script lists any new text that has no translation yet (it stays in English until you add it).
Add those lines to `i18n/es.json` and run the build again. Interface messages in
`js/functions.js` (form feedback, project count) have English and Spanish versions in the `T` object.

## WhatsApp

Set `WHATSAPP_NUMBER` at the top of `js/functions.js` (international format, e.g. `50760000000`).
While it is empty, all WhatsApp buttons stay hidden.

## Contact form

The "project brief" form does not send anything to a server. It builds a message
and opens either the visitor's email app (to `info@itmc.cloud`) or WhatsApp. To change
the address, update `CONTACT_EMAIL` in `js/functions.js` and the `mailto:` links
in every page.
