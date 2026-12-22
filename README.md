# What the administrations told the Commission

An interactive data story built on the Gherbal Initiative's access-to-information dashboard
(<https://elgherbal.org/en/dashboards/ATI>). It sets what Lebanese public bodies declared to the
National Anti-Corruption Commission against what Gherbal actually filed and got back.

Built with **React 18** and **Vite 5**. No other libraries.

---

## Run it locally (VS Code)

You need **Node.js 18 or newer** (check with `node -v`).

1. Open this folder in VS Code (**File → Open Folder…**).
2. Open the terminal (**Terminal → New Terminal**) and install the dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open the address it prints (usually <http://localhost:5173>). The page reloads as you edit files.

Other commands:

| Command           | What it does                                              |
| ----------------- | --------------------------------------------------------- |
| `npm run build`   | Builds the production site into `dist/`                   |
| `npm run preview` | Serves the built `dist/` folder locally to check it       |

---

## Deploy to Vercel

**Option A — from GitHub (recommended)**

1. Push this folder to a GitHub repository.
2. On <https://vercel.com/new>, import the repository.
3. Vercel detects Vite automatically. Keep the defaults:
   - Framework preset: **Vite**
   - Build command: `npm run build`
   - Output directory: `dist`
4. Click **Deploy**.

**Option B — from your computer**

```bash
npm install -g vercel
vercel          # first time: answer the prompts, keep the defaults
vercel --prod   # publish to production
```

No environment variables are needed.

---

## Project structure

```
ati-dashboard/
├── index.html                 Page shell: title, Cairo font, <div id="root">
├── package.json               Dependencies and npm scripts
├── vite.config.js             Vite configuration (React plugin)
├── vercel.json                Sends every URL to index.html so sub-pages load directly
├── public/                    Served as-is at the site root
│   ├── ati-data.json          All the data (bodies, requests, answers)
│   └── logos.webp             Every body's logo packed into one image (a sprite)
└── src/
    ├── main.jsx               Entry point: loads global styles and mounts <App />
    ├── App.jsx                Picks the page from the URL; state shared between sections
    ├── pages.js               The four sub-pages: path, text key and colour
    ├── router.jsx             Tiny router: /en/… and /ar/… URLs, navigate(), <Link>
    ├── i18n/
    │   ├── en.json            All English interface text
    │   ├── ar.json            The same keys in Arabic
    │   └── i18n.js            useT(), useLocale(), date formatting, language settings
    ├── styles/
    │   └── global.css         Monaqasa theme tokens (colours, light/dark) and shared classes
    ├── data/
    │   ├── useAtiData.js      Loads public/ati-data.json
    │   ├── normalizeData.js   Turns the file's short keys into descriptive names
    │   ├── DashboardDataContext.js  Makes the data available to every section
    │   ├── reference.json     Fixed lists: statuses, request routes (colours), body types (name keywords), source links
    │   ├── constants.js       Reads reference.json and exports it under clear names
    │   └── figures.js         Works out every total and percentage the pages show
    ├── hooks/
    │   ├── useCountUp.js      Animated number counting
    │   ├── useInViewOnce.js   "Has this scrolled into view yet?"
    │   ├── useElementWidth.js Element width, updated on resize
    │   └── usePrefersReducedMotion.js
    ├── utils/
    │   ├── format.js          Number and percentage formatting
    │   └── logoSprite.js      Cuts one logo out of logos.webp; initials fallback
    ├── components/            Pieces used across the page
    │   ├── Hero.jsx           Home page header: headline, intro, a card per sub-page
    │   ├── ChartLinks.jsx     Icons under the header that jump to each home-page chart
    │   ├── Crumbs.jsx         Sub-page header: Back button and breadcrumb
    │   ├── Strip.jsx          Thin navy strip at the top of every page
    │   ├── Section.jsx        Section wrapper: title with accent bar + subtitle, fades in on scroll
    │   ├── ToggleGroup.jsx    Row of pill buttons (one selected)
    │   ├── Logo.jsx           A body's logo square
    │   ├── Tooltip.jsx        Floating tooltip that follows the mouse
    │   ├── CaseFile.jsx       Pop-up with one body's full record
    │   └── Footer.jsx         Source and method notes
    └── sections/              One folder per section, in page order
        ├── Sieve/             1,480 dots stepped through the register
        │   ├── Sieve.jsx            Steps, captions and pile labels
        │   ├── SieveAnimation.js    Canvas drawing and pile layout (plain JS)
        │   └── sieveSteps.js        Text of the five steps
        ├── Envelopes/         324 logo tiles sorted into piles
        │   └── tileLayout.js        Where each tile goes in each view (pure function)
        ├── Scale/             Balance scale, answer-rate rings, "the answers don't add up"
        ├── Letters/           2,857 envelopes posted into mailboxes
        │   ├── LettersAnimation.js  Canvas drawing (plain JS)
        │   └── mailboxes.js         Mailbox definitions and letter building
        ├── Gaps/              The 20 widest gaps per group
        ├── Ledger/            Searchable, sortable list of all 324 bodies
        ├── AskedByOthers/     The 95 bodies asked only by others
        │   └── bodyTypes.js         Kind of body, read from its Arabic name
        └── NoFile/            The 38 bodies with no file at the Commission
```

### Pages

The design follows <https://experts-register.vercel.app/en/>: a home page that tells the story, and
sub-pages for looking things up, opened from the cards in the home page header.

Every page exists in English (`/en/…`) and Arabic (`/ar/…`). The language link in the navy strip
at the top opens the same page in the other language. Old links without a language (`/`, `/gaps`)
open the English page.

| URL (after `/en` or `/ar`) | Page                       | Section shown                     |
| -------------------------- | -------------------------- | --------------------------------- |
| `/`                        | Home                       | Sieve, Envelopes, Scale, Letters  |
| `/bodies`                  | Find a body                | Ledger                            |
| `/gaps`                    | Biggest gaps               | Gaps                              |
| `/asked-by-others`         | Asked by others            | AskedByOthers                     |
| `/no-file`                 | No file at the Commission  | NoFile                            |

### Languages

All interface text is in `src/i18n/en.json` and `src/i18n/ar.json`, under the same keys.
Components get it with `const t = useT()`, then `t('gaps.title')`, or with figures:
`t('ledger.showing', { count, total })` fills in `{count}` and `{total}`. To change a sentence,
edit it in both files; to add one, add the same key to both. Body names stay in Arabic in both
languages, as in the data. Numbers use Western digits (1,480) in both.

Arabic pages read right to left (`dir="rtl"` on the page). Most styles use `start`/`end`, so they
flip on their own; the few exceptions are at the end of `src/styles/global.css`. The tile field is
mirrored so tiles fill from the right; the two canvas animations keep their left-to-right drawing.

### How it fits together

- **Data** is loaded once in `App.jsx` and shared through `DashboardDataContext`. Sections read it
  with `useDashboardData()`; it is `null` until the file has loaded.
- **Each section** is a folder with its component and its own CSS. Global tokens such as
  `--accent` and `--navy` come from `src/styles/global.css`.
- **The two canvas animations** (the sieve and the letters) are plain JavaScript classes. The React
  component creates the class, tells it what to show, and renders the HTML around it (buttons,
  labels, counters). The class only draws.
- **Shared state** lives in `App.jsx`: the "324 envelopes" view and the "widest gaps" tab (so the
  chosen view survives moving between pages), and the open case file (because four sections can open it).

### Updating the data

Replace `public/ati-data.json` with a new export in the same format. The short keys are documented
at the top of `src/data/normalizeData.js`. If bodies are added, `public/logos.webp` needs the new
logos, at the positions given by each body's `l` (logo index).

No numbers are typed into the components. Every count, total and percentage on the pages is worked
out from the data file in `src/data/figures.js` (available as `data.figures`), so replacing the
data file updates all the text. Fixed lists (statuses, the four request routes and their colours,
body types and their Arabic name keywords, and the source links and year) live in
`src/data/reference.json`; their names in each language are in `src/i18n`. The register date
shown in the footer comes from the data file.

---

**Source.** National Anti-Corruption Commission, access-to-information dashboard
(nacc.gov.lb/ati-dashboard), 2025, register read 30 September 2026; Gherbal Initiative request
records.
