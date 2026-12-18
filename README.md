# Sani Suleiman Haruna, portfolio

Personal portfolio site for Sani Suleiman Haruna, software developer, cyber security analyst and machine learning engineer based in Kano, Nigeria.

## What is on the site

- About, experience timeline, research and publications, skills, education, certifications and contact
- A hero scene where network flows pass a detector line and some are flagged. Visitors can click or tap a flow to flag it
- Downloadable resume in `assets/Sani_Suleiman_Haruna_Resume.pdf`

## How it is built

Plain HTML, CSS and JavaScript with no build step and no dependencies.

```
index.html          page content
css/styles.css      layout, colours, type and motion
js/main.js          hero scene, scroll effects, menu and copy buttons
assets/             resume PDF and favicon
```

Fonts are Archivo and IBM Plex Sans from Google Fonts. The site works on phones and desktops, supports keyboard navigation, and turns off motion for visitors who ask their device for reduced motion.

## Run it locally

Open `index.html` in a browser, or serve the folder:

```
python3 -m http.server 8000
```

Then visit http://localhost:8000.

## Publish with GitHub Pages

In the repository, open Settings, then Pages. Under "Build and deployment", choose "Deploy from a branch", pick `main` and the `/ (root)` folder, and save. The site goes live at `https://baffaabba.github.io/Portfolio/`.

## Updating content

All text lives in `index.html`. Each section is marked with an `id` (`experience`, `research`, `skills`, `education`, `certifications`, `contact`). Replace the resume PDF in `assets/` with the same file name when it changes.
