# Putting the gallery on GitHub Pages

Everything in this folder is the website. `index.html` is the gallery, and the three
`*-static` folders are the live demos it links to.

## Before uploading
1. Open `index.html` in Notepad and find the `SHOP = {` block near the bottom.
   Set your shop `name`, `email`, optional `orderLink` (Facebook/Messenger link) and prices.

## Easiest: GitHub Desktop (handles all ~100 files at once)
1. Create a GitHub account (or organization) named after your brand, e.g. `yourbrand`.
2. On github.com click **New repository**. Name it `yourbrand.github.io` (public).
   This gives the site address `https://yourbrand.github.io` with no extra folder.
3. Install GitHub Desktop, choose **Clone repository**, and pick the new repo.
4. Copy everything inside this folder (including the hidden `.nojekyll` file)
   into the cloned folder. Then **Commit to main** and **Push origin**.
5. On github.com go to the repo's **Settings → Pages**. Set Source to
   **Deploy from a branch**, branch `main`, folder `/ (root)`, and click Save.
6. Wait 1–2 minutes, then open `https://yourbrand.github.io`.

## Uploading in the browser instead
GitHub's web upload takes at most 100 files at a time, so upload in two batches:
first `index.html`, `.nojekyll` and `gallery-assets`, then the three `*-static` folders.
Drag the folders themselves onto the "Add file → Upload files" page so their structure is kept.

## Notes
- Any repo name works too (e.g. `wedding-templates`). Then the address is
  `https://yourbrand.github.io/wedding-templates/`. All links are relative, so both work.
- File names are case-sensitive on GitHub. Don't rename files or folders.
- The demos use the demo RSVP mode, so visitors' test replies aren't saved anywhere.
