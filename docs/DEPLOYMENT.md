# Deployment

This document explains how the ITMC website gets from GitHub to https://itmc.cloud, and what to do
when something goes wrong.

## Summary

```
 feature branch ──push──▶ GitHub ──▶ Vercel preview link (review only)
        │
   pull request
        │ merge
        ▼
      dev ──push──▶ GitHub ──webhook──▶ Hostinger ──▶ https://itmc.cloud  (LIVE)
                         ├──────────▶ Vercel production build
                         └──────────▶ GitHub Pages
```

**`dev` is the live branch.** Every push or merge to `dev` is published to itmc.cloud within
seconds. There is no manual approval step after merging.

## Hostinger (itmc.cloud)

- The repository has a **GitHub webhook** that calls Hostinger on every `push` event
  (`https://webhooks.hostinger.com/deploy/…`).
- Hostinger then pulls the branch configured in its panel and copies the files to the website.
  The live site updated immediately after the merge into `dev`, so the configured branch is `dev`.
- The webhook fires for pushes to **any** branch, but Hostinger only deploys its configured branch.
  Pushing a feature branch does not change the live site.

**Where to check or change the settings:** hPanel → **Websites** → itmc.cloud → **Advanced** → **Git**.
There you can see the repository, the branch, the auto-deployment webhook, and deploy manually.

**Known issue:** the same Hostinger webhook is registered **twice** in GitHub
(Settings → Webhooks), so each push triggers two deployments. It is harmless, but one of them can be
deleted.

### Server settings (.htaccess)

Hostinger keeps its own `.htaccess` file in the website folder (`public_html`), with server settings
such as the HTTPS redirect. **Do not add an `.htaccess` file to this repository**: Git refuses to
overwrite the existing file on the server, the deployment fails, and *no* changes go live. This
happened once (December 2026) and the file was removed from the repository to restore deployments.

To change server settings (for example, to use `404.html` as the error page), edit `.htaccess` in
hPanel → **File Manager** → `public_html`, and add for example:

```apache
ErrorDocument 404 /404.html
```

**If deployments stop updating the site:** open hPanel → **Git** and read the deployment log. An
error like *"untracked working tree files would be overwritten by merge"* means a file in the
repository conflicts with a file created directly on the server. Remove one of the two copies and
deploy again.

### CDN cache

itmc.cloud is served through Hostinger's CDN. HTML pages update immediately, but CSS and JavaScript
are cached for up to 7 days (`Cache-Control: max-age=604800`). In December 2026 this caused visitors
to receive new pages with old styles and scripts.

The fix is built in: `python tools/build_es.py build` adds a content-based version tag to every CSS
and JavaScript link (`style.css?v=…`). When a file changes, its tag changes, so the CDN and browsers
fetch the new copy. **Run the build before every commit.**

If the site still looks outdated after a deployment, clear the CDN cache in hPanel → **Websites** →
itmc.cloud → **Performance** → **CDN** → **Flush cache**.

## Vercel

- Every pushed branch and every pull request gets a **preview URL**, posted as a comment on the pull
  request. Use it to review changes (including on a phone) before merging.
- Merges to `dev` also create a Vercel **production** deployment. The public domain itmc.cloud is
  served by Hostinger, not Vercel.

## GitHub Pages

Pushes to `dev` also publish to GitHub Pages (environment `github-pages`). It is a secondary copy
of the site and does not serve itmc.cloud.

## Rolling back

If a change on `dev` breaks the live site:

1. **Revert the merge** (safest, keeps history):
   ```sh
   git checkout dev && git pull
   git revert -m 1 <merge-commit-sha>
   git push origin dev
   ```
   Or use the **Revert** button on the merged pull request in GitHub and merge the revert pull request.
2. The push triggers the webhook and Hostinger deploys the previous version.
3. If the webhook does not fire, deploy manually from hPanel → **Git** → **Deploy**.

Do not force-push to `dev`.

## Recommended improvement: separate live branch

Today `dev` is both the working branch and the live site. A safer setup:

1. Create a `main` branch from `dev`.
2. In hPanel → Git, change the deployed branch to `main`.
3. Keep merging work into `dev`; when ready to publish, open a pull request from `dev` into `main`.
4. Optionally protect `main` in GitHub (Settings → Branches) so it requires an approved pull request.

This gives one final review step before changes reach itmc.cloud.

## Before going live: checklist

- [ ] Vercel preview reviewed in English and Spanish, desktop and phone
- [ ] `python tools/build_es.py build` run (version tags updated, no missing translations)
- [ ] Links, menu, project filter and contact form tested on the preview
- [ ] New pages added to `sitemap.xml`
