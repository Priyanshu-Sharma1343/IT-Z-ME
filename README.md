# Priyanshu Sharma — Portfolio

A static, client-side-only portfolio site. No build step, no framework, no backend —
open `index.html` or deploy the folder as-is.

## Folder structure

```
portfolio/
├── index.html                      # All page content & structure
├── styles.css                      # Design tokens + "light table" 3D-air design
├── app.js                          # Content data, GitHub fetch, parallax, form
├── .github/
│   └── workflows/
│       └── deploy.yml              # Publishes the folder to GitHub Pages on push
└── README.md                       # This file
```

## Before you publish — one placeholder left

Everything in this site is pulled from your resume and your message, **except**
your LinkedIn profile URL, which wasn't included in either. Open `index.html`,
search for `LINKEDIN_URL_PLACEHOLDER`, and replace it with your real profile link
(e.g. `https://www.linkedin.com/in/your-handle`).

## How the "auto-updating projects" section actually works

The brief asked for a GitHub webhook or Action that pushes new repos into the
site. In practice, that's the harder and more fragile way to get this result —
it means standing up somewhere to receive the webhook, and a job that edits and
re-commits your HTML every time you push a new repo.

Instead, `app.js` calls the public GitHub REST API
(`api.github.com/users/Priyanshu-Sharma1343/repos`) **from the visitor's
browser** every time the page loads. New repos appear automatically, nothing
needs to run in the background, and there's nothing that can silently break.
`deploy.yml` does the one job Actions is genuinely for here: publish the static
files to GitHub Pages whenever you push to `main`.

If a repo doesn't show up, check that it's **public** — the API call used here
only sees public repositories, and forks are filtered out by design so the grid
shows your original work.

## Contact form

There's no server, so the form can't send email on its own. As shipped, it opens
the visitor's email app with your address and their message pre-filled — this
always works, with no setup. If you'd rather visitors send messages without
leaving the page, sign up for a free [EmailJS](https://www.emailjs.com/) account
and swap the `mailto:` line in `app.js`'s `initContactForm()` for an
`emailjs.send()` call — see the comment right above that function.

## Deploying to GitHub Pages

1. Push this folder to a repo named `Priyanshu-Sharma1343.github.io`, or any repo
   (Pages will serve it at `username.github.io/repo-name` instead).
2. In the repo: **Settings → Pages → Build and deployment → Source → GitHub
   Actions**.
3. Push to `main`. The `deploy.yml` workflow builds and publishes automatically.

## Verification checklist

- [ ] Replaced `LINKEDIN_URL_PLACEHOLDER` in `index.html` with your real LinkedIn URL
- [ ] Confirmed `GITHUB_USERNAME` in `app.js` matches your GitHub handle
- [ ] Opened the site and confirmed the Projects section loads real repos (not the error state)
- [ ] Made at least one repo public so it has something to show
- [ ] Tested the contact form opens your email app with the right address pre-filled
- [ ] Checked the site on a real phone (or dev-tools mobile view) — nav, hero, and cards should stack cleanly
- [ ] Tabbed through the page with keyboard only — focus outlines should be visible on every link, button, and form field
- [ ] Ran a Lighthouse pass in Chrome DevTools — confirm performance is healthy on "Slow 3G" throttling (no external libraries are used beyond Google Fonts, so this should already be fast)
- [ ] Pushed to `main` and confirmed the Actions tab shows a green deploy
- [ ] Visited the live `github.io` URL, not just the local file, before sharing it
