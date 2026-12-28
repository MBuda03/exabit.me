# exabit.me

The exabit website: a home page, projects and a blog. Built with [Astro](https://astro.build) as static files.

## Work on it

```sh
npm install
npm run dev          # http://localhost:4321, shows drafts and placeholders
npm run check        # type check
npm run build        # public build into dist/, without drafts
npm run build:draft  # same as public, but with drafts and placeholders
```

## Contact email

The contact email is in `src/site.ts`. `npm run build` stops if it is empty.

## Write a post

Add a Markdown file to `src/content/blog/`. The file name becomes the address.

```md
---
title: 'Title of the post'
description: 'One sentence for the list and for search results.'
date: 2027-01-15
cover: 0
---
```

`cover` picks the bit pattern: 0 wave, 1 glow, 2 stripes. While `draft: true` is set, the post is left out of the public build and does not need a date. This repository is public, so a committed draft can still be read on GitHub.

## Add a project

Add it to `src/data/projects.ts` and make a page for it in `src/pages/projects/`.

The Mendwright privacy policy is `src/data/mendwright-privacy.html`, a copy of `store/privacy-policy.html` in the game's repository. The app stores link to `/projects/mendwright/privacy/`, so keep that address, and change both files together.

## Publishing

`.github/workflows/deploy.yml` builds and publishes the site on every push to `main`. It works once GitHub Pages is set to **GitHub Actions** under Settings > Pages > Source. The custom domain is kept in the same settings.
