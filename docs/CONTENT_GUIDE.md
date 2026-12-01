# Content guide

How to update the text and sections of the ITMC website, and the rules that keep the content
consistent and accurate. After any English change, run `python tools/build_es.py build` and add the
missing Spanish translations to `i18n/es.json`.

## Content rules

These were decided by ITMC and apply to every page:

- **Client names are confidential.** Describe a project by *what was built* and the *type of client*
  (e.g. "Laboratory management system · Clinical laboratory"), never by the client's name.
- **Mobile is Android only.** Do not mention iOS or cross-platform apps.
- **Don't let one product type define ITMC.** General statements (like the home page intro) describe
  ITMC broadly; specific products (ERP, CRM, Android…) appear next to the other services.
- **Only true claims.** No invented numbers, testimonials, certifications or results. If a case study
  has real metrics, add them; otherwise describe the outcome in plain terms.
- **Tone:** clear, plain and professional. Avoid hype ("massive ROI", "cutting-edge", "world-class").
  Speak to the visitor as "you" ("usted" in Spanish).
- **Brand:** company name *ITMC Software Consulting and Technical Support*; motto
  *"Your success is our commitment."* / *"Su éxito es nuestro compromiso."*

## Where things live

| Content | File | Notes |
|---|---|---|
| Hero, solution cards, featured projects, industries | `index.html` | Featured projects are copies of items from `work.html` |
| Company description, story, values, quality practices | `about.html` | Founder photo placeholder is in "Our story" |
| Service areas, consulting, engagement models, technology | `services.html` | Side menu links must match section `id`s |
| QA as a Service | `qa.html` | |
| Project list and case study cards | `work.html` | |
| Case studies | `case-*.html` | |
| FAQ, contact details, brief form | `contact.html` | |
| Footer, header | every page | Change in all English pages |

## Common tasks

### Add a project

1. In `work.html`, copy an existing `<li class="work-item" …>` block inside `#work-list`:
   ```html
   <li class="work-item" data-category="web">
       <div class="work-title">
           <h3>What was built</h3>
           <span>Type of client</span>
       </div>
       <p>One or two sentences: what it does and for whom.</p>
       <p class="meta">Technology · Technology · Technology</p>
   </li>
   ```
2. Set `data-category` to one of: `web`, `business`, `mobile`, `media`, `sites`, `automation`.
   These match the filter buttons; the "Showing X of Y projects" counter updates automatically.
3. Update the project count where it appears as text:
   - `index.html`: "Projects delivered" number, "A few of the N projects…", "See all N projects"
   - `work.html`: page description and intro ("N projects for…")
4. Optionally add the project to `index.html` → *Recent projects* (keep it to six).
5. Add the details to `doc/projects.md` for reference.

### Add a case study

1. Copy `case-erp.html` to `case-<name>.html` and replace the text: hero, facts (`<dl class="case-facts">`),
   challenge, what we built, how we worked, outcome.
2. Add a card for it in `work.html` → *Case studies*, and in the *More of our work* section of the
   other case studies.
3. Add a "Read the case study" link to the project in `work.html` (and `index.html` if featured):
   ```html
   <a href="case-<name>.html" class="link-arrow case-link">Read the case study</a>
   ```
4. Add the page to `sitemap.xml` (English and Spanish URLs).

### Add or edit an FAQ entry

In `contact.html`, inside `<div class="faq">`:

```html
<details>
    <summary>The question?</summary>
    <p>The answer.</p>
</details>
```

### Add an industry

In `index.html` → `#industries`, copy an `<li>` with its inline SVG icon. Keep the grid full
(multiples of four on desktop). Icons are simple 24×24 line drawings using `stroke`, no fill.

### Change contact details

- Email: `CONTACT_EMAIL` in `js/functions.js` and the `mailto:` links in every page.
- WhatsApp: `WHATSAPP_NUMBER` in `js/functions.js`.
- Location: footer of every page and `contact.html`.

### Add a new page

1. Copy the closest existing page (for the header, footer and call-to-action band).
2. Add it to the header or footer navigation in **all** pages if it should be linked there.
3. Run `python tools/build_es.py build`; the script picks up every `*.html` in the root automatically
   and lists the new strings to translate.
4. Add the English and Spanish URLs to `sitemap.xml`.

## Images

- Store images in `img/`. Use descriptive file names (`founder.jpg`, not `IMG_2041.jpg`).
- Compress photos before adding them (aim for under 300 KB).
- Always include `alt` text that describes the image.
