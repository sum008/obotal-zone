# Obotal Zone — Data Engineering Study Notes

A mobile-first, searchable website for studying Data Engineering concepts. Built from an Obsidian vault, published to GitHub Pages.

## Features

- **Mobile-first responsive design** — works great on phone, tablet, desktop
- **Full-text search** — instant client-side search via Pagefind (~50KB)
- **Dark/light theme** — respects system preference, manual toggle persists
- **Obsidian-compatible** — wikilinks `[[Topic]]`, frontmatter, Mermaid diagrams, tags
- **Code blocks** — syntax highlighting, copy button, line numbers on hover
- **Keyboard shortcuts** — `/` search, `j/k` navigate, `t` theme, `?` help
- **Offline-ready** — service worker for offline reading (Phase 3)
- **Print-friendly** — clean PDF export via browser print
- **Free hosting** — GitHub Pages with automatic deploy on push

## Quick Start

### Prerequisites
- Node.js 20+
- npm

### Local Development
```bash
# Clone and install
git clone https://github.com/yourusername/obotal-zone.git
cd obotal-zone
npm install

# Link your Obsidian vault (or copy notes to src/notes)
ln -s ~/Documents/Engineering\ Docs src/notes

# Start dev server (Eleventy + Vite)
npm run dev
```

Visit `http://localhost:8080` (Eleventy) with Vite HMR on `http://localhost:3000`.

### Adding New Notes
1. Add `.md` file to your Obsidian vault (or `src/notes/`)
2. Include frontmatter:
```yaml
---
type: study-topic
area: Data Engineering
topic: "Your Topic Title"
source_url: "https://..."
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/05-apache-spark-and-pyspark
---
```
3. Commit and push — GitHub Actions builds and deploys automatically (~2 min)

## Project Structure
```
obotal-zone/
├── src/
│   ├── _includes/          # Nunjucks partials
│   ├── _layouts/           # Base layouts (base, home, subject, note, search, tag)
│   ├── _data/              # Global data
│   ├── assets/
│   │   ├── css/            # CSS (variables, reset, typography, layout, components, code, search, print)
│   │   ├── js/             # Vanilla JS modules (theme, navigation, search, mermaid, code-blocks)
│   │   └── fonts/          # Self-hosted fonts (optional)
│   ├── notes/              # Symlink to Obsidian vault
│   └── index.njk           # Home page
├── scripts/
│   └── generate-notes-json.js  # Build-time search index generation
├── .eleventy.js            # Eleventy config
├── vite.config.js          # Vite config
├── postcss.config.js       # PostCSS config
├── package.json
└── .github/workflows/
    └── deploy.yml          # GitHub Pages deployment
```

## Tech Stack
- **Eleventy (11ty)** — Static site generator
- **Vite** — Dev server + asset bundling
- **Pagefind** — Client-side search
- **Mermaid.js** — Diagram rendering
- **Prism.js** — Syntax highlighting (via CSS)
- **Nunjucks** — Templating
- **PostCSS** — CSS processing

## Design System
- **Colors**: Deep charcoal base (`#0A0E14`), teal-cyan accent (`#00D4AA`)
- **Typography**: Space Grotesk (display), IBM Plex Sans (body), JetBrains Mono (code)
- **Spacing**: 4px base unit system
- **Subject colors**: Each area has a distinct hue for wikilinks and UI accents

## Keyboard Shortcuts
| Key | Action |
|-----|--------|
| `/` | Focus search |
| `j` | Next note (in subject) |
| `k` | Previous note |
| `h` | Go home |
| `t` | Toggle theme |
| `?` | Show shortcuts help |
| `Esc` | Close modals |

## Deployment

### GitHub Pages (Automatic)
1. Create repo on GitHub
2. Push to `main` branch
3. Enable GitHub Pages in repo settings (source: GitHub Actions)
4. Site deploys automatically on every push

### Custom Domain (Optional)
Add `CNAME` file to `src/` with your domain:
```
notes.yourdomain.com
```

## Syncing from Multiple Sources

The build script (`scripts/generate-notes-json.js`) reads from `src/notes/`. You can:

1. **Symlink** (recommended): `ln -s /path/to/obsidian src/notes`
2. **Copy**: `cp -r /path/to/obsidian/* src/notes/`
3. **Multiple folders**: Modify the script to walk multiple directories

## License

MIT — Feel free to use as a template for your own notes site.

---

Built with ❤️ for learning Data Engineering