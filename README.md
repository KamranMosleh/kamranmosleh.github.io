<p>
  <a href="https://kamranmosleh.github.io/" aria-label="Visit the portfolio"><img src="images/portfolio-logo.svg" alt="Kamran Mosleh portfolio logo — feedback and adaptive evolution" width="72" height="41"></a>
</p>

# Kamran Mosleh — portfolio

A buildless HTML/CSS portfolio for engineering, digital technology and applied research.

## Local preview

From this directory, run `python -m http.server 8765 --bind 127.0.0.1`, then open `http://127.0.0.1:8765`.

No package installation, external fonts or analytics are required. Native HTML disclosures and links work without JavaScript. Dark mode is the default; the local theme script allows visitors to choose light mode and remember that choice on this browser. The project map has a separate local script for branch navigation and a position indicator.

## Structure

- `images/portfolio-logo.svg`: scalable feedback-and-evolution logo.
- `favicon.svg`: compact two-bar variant for browser tabs.
- `index.html`: Work, Applied Research (including future research questions), Engineering Concepts & Insights, Product Lab, About, CV request and Contact.
- `images/social-preview.png`: 1200 × 630 link-preview image (Open Graph), a capture of the homepage hero.
- `css/style.css`: shared responsive styles, focus states, reduced-motion and print support.
- `js/project-map.js`: synchronizes the mobile branch selector with horizontal scrolling.
- `js/theme.js`: applies the saved theme before render and controls the site-wide theme switch.
- `research/digitalization_in_engineering/index.html`: compatibility page for the retired general note; it points visitors to Applied Research and Research interests.
- `projects/project1.html`: compatibility page replacing the former sample project.
- `scripts/check_site.py`: local link, markup and content-boundary checks. Run `python scripts/check_site.py`.
- `scripts/check_theme.js`: theme preference regression checks. Run `node scripts/check_theme.js`.

The original image files are retained but are not used in the redesigned pages. The homepage illustration is an original abstract SVG, explicitly labeled conceptual; it is not a project screenshot or measured data.

## Content rules

Keep underlying project repositories private. Never add their source code or repository URLs to portfolio pages, assets or downloads. The only approved external links are listed in `APPROVED_EXTERNAL_LINKS` in `scripts/check_site.py`: the published LinkedIn video post, the LinkedIn profile page, the GitHub profile page (not individual repositories) and the Sharif University library record of the RCS thesis. Only use approved, sanitized project descriptions and media. Respect employer/client IP, separate personal contributions from team achievements, and obtain consent before adding collaborators' names, affiliations or logos. Keep clearance evidence outside this public repository.

Slab Research must retain the status **Research completed; manuscript in preparation** until a new milestone is confirmed. It is collaborative concrete-slab research, not a publication entry. Do not invent results, methods, authorship order, a venue or DOI. Coauthor names and research material require consent.

The CV action currently requests the current CV by email. Replace it with a download only when an approved public CV is supplied. Do not fabricate a CV or publish personal planning notes.

## Release boundary

GitHub Pages publishes the site from `main`, so merging a pull request publishes it. Make every change on a feature branch and merge it only after the owner has reviewed copy, project permissions, attribution and product maturity. Local preview and checks do not publish anything, and no separate deployment workflow is used.
