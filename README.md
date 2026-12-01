# ITMC Website

Static marketing site for ITMC Software Consulting.

## Structure

- `index.html` – home: overview, solutions, approach, featured work, industries
- `about.html` – what is ITMC, our story, values, quality assurance
- `services.html` – six service areas, consulting detail, engagement models, technology
- `work.html` – all projects with filters
- `contact.html` – project brief form, email and WhatsApp, FAQ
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

## WhatsApp

Set `WHATSAPP_NUMBER` at the top of `js/functions.js` (international format, e.g. `50760000000`).
While it is empty, all WhatsApp buttons stay hidden.

## Contact form

The "project brief" form does not send anything to a server. It builds a message
and opens either the visitor's email app (to `info@itmc.cloud`) or WhatsApp. To change
the address, update `CONTACT_EMAIL` in `js/functions.js` and the `mailto:` links
in every page.
