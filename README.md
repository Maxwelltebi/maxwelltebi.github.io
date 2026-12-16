# Devfolio: Maxwell Tebi

Personal portfolio. Next.js (static export) + Tailwind, hosted on GitHub Pages.

## Run it

```
npm install
npm run dev        # http://localhost:3000
npm run build      # static site in out/
```

The wordmark intro plays once per browser session. To see it again, open the page in a new tab or clear
session storage.

## Where things live

| What | File |
| --- | --- |
| All copy, links, nav, availability, Contact and footer text | `src/config/site.ts` |
| Projects / Experience / Education text and numbers | `src/config/work.ts`, `experience.ts`, `education.ts` (the research role reads `research.ts`) |
| Section components | `src/components/{projects,experience,education,contact,footer}/` |
| The star card every section is built from (opens on click) | `src/components/cards/StarCard.tsx`, `star-card.css` |
| The one stretch of night behind Projects, Experience and Education | `src/components/night/NightBand.tsx`, `night.css` |
| Shared section header, scroll reveal | `src/components/SectionHeader.tsx`, `section.css`, `RevealScope.tsx` |
| Portrait (Contact) | `public/contact/portrait.webp` |
| Project screenshots | `public/work/` |
| Hero (navbar, intro, night scene, light) | `src/components/hero/Hero.tsx`, `hero.css` |
| Footer (the same clifftop at dawn) | `src/components/footer/Footer.tsx`, footer styles in `contact.css` |
| Scene geometry (land outline, laptop, wires) | `src/components/hero/scene.ts` |
| Résumé window | `src/components/ResumeModal.tsx` |
| Résumé PDF and page images | `public/resume/` |

When the AI-text detector paper is out, set `paper` in `src/config/research.ts` to its link.

## The hero's paintings

The sky (`public/scene/sky.webp`) and the clifftop (`public/scene/cliff.webp`) are original, painted in code.
To change them (needs Python with `numpy`, `opencv-python`, `scipy` and `pillow`):

```
python scripts/scene/paint_sky.py OUT_DIR
python scripts/scene/paint_cliff.py OUT_DIR    # prints LAND, LAPTOP and WIRES
```

Convert the two PNGs to WebP in `public/scene/`, then paste the printed numbers into
`src/components/hero/scene.ts` so the headline, glow and wires still line up with the land.

## Updating the résumé

1. Replace `public/resume/Maxwell_Tebi_Resume.pdf` (keep the phone number off the public copy).
2. Re-render the page images and link positions (needs Python with `pymupdf` and `pillow`):

   ```
   python scripts/render_resume.py public/resume/Maxwell_Tebi_Resume.pdf public/resume src/config/resume.json
   ```

## Deploying

Push to a GitHub repo named `maxwelltebi.github.io` (the site is then served at the root,
https://maxwelltebi.github.io). In the repo: Settings → Pages → Source: **GitHub Actions**.
`.github/workflows/deploy.yml` builds and publishes on every push to `main`.
