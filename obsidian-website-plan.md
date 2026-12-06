# Obsidian Study Materials Website - Implementation Plan & Design

## Project Overview

Transform your Obsidian vault (`Engineering Docs`) into a **mobile-first, searchable, GitHub Pages-hosted website** for studying data engineering concepts. The site should feel like a purpose-built learning platform—not a generic docs site—with distinctive visual identity reflecting the technical depth of your content.

---

## Content Analysis Summary

### Vault Structure
- **140+ markdown files** across 12 subject areas
- **Frontmatter metadata**: `type` (study-topic/index), `area`, `topic`, `source_url`, `source_status`, `tags`
- **Content types**: Deep technical explanations, code examples, analogies, comparison tables, Mermaid diagrams
- **Cross-references**: Wikilinks (`[[Topic Name]]`) throughout
- **No images/media** currently (pure markdown)

### Subject Areas (with note counts)
| Area | Notes | Key Topics |
|------|-------|------------|
| Apache Spark and PySpark | ~48 | Joins, memory, AQE, configs, UDFs, partitioning |
| Data Modeling and Warehousing | ~13 | Fact/dim tables, SCDs, OLAP, data vault, grain |
| Data Platforms and Ecosystem | ~14 | Hadoop, Hive, Delta Lake, Trino, Redshift, Databricks |
| Generative AI | ~12 | Embeddings, transformers, attention, QKV, CBOW |
| SQL and Databases | ~7 | Query execution, window functions, PostgreSQL |
| Streaming and Event Processing | ~3 | Windowing, event-time vs processing-time |
| Python and DSA | ~2 | Set operations, DSA patterns |
| ETL and Data Engineering | ~2 | Design optimization |
| DevOps and Orchestration | ~1 | Docker CI/CD |
| Game Development and Physics | ~2 | (curated notes) |
| Other Topics | ~9 | Miscellaneous |
| Study Plan | ~1 | Planning materials |

---

## Technology Stack Recommendation

### Primary Choice: **Eleventy (11ty) + Vite**
```
┌─────────────────────────────────────────────────────────────┐
│  Eleventy (SSG)                                             │
│  ├── Markdown processing with frontmatter                   │
│  ├── Collections from folder structure                      │
│  ├── Nunjucks templates (clean, powerful)                   │
│  ├── Fast builds (~2s for 140 files)                        │
│  └── Zero client JS by default                              │
├─────────────────────────────────────────────────────────────┤
│  Vite (dev server + asset pipeline)                         │
│  ├── Hot module replacement                                 │
│  ├── CSS/JS bundling for interactive features               │
│  └── Production optimization                                │
├─────────────────────────────────────────────────────────────┤
│  GitHub Actions → GitHub Pages (free hosting)               │
└─────────────────────────────────────────────────────────────┘
```

### Why Not Others?
| Tool | Reason |
|------|--------|
| **Astro** | Great but overkill; island architecture not needed |
| **Hugo** | Fast but Go templates less flexible for custom processing |
| **Quartz** | Obsidian-specific but opinionated; hard to customize deeply |
| **Docusaurus** | React-heavy; slower mobile; over-engineered for static content |
| **Jekyll** | Ruby dependency; slower; limited markdown extensions |

### Key Libraries
- **markdown-it** + plugins: frontmatter, anchors, TOC, wikilinks, Mermaid
- **Pagefind** - Client-side full-text search (zero backend, ~50KB gzipped)
- **Mermaid.js** - Diagram rendering (already in your notes)
- **Prism.js** - Syntax highlighting (lightweight)
- **Vanilla JS** - Search, navigation, theme toggle (no framework)

---

## Information Architecture

### Site Map
```
/
├── /                          ← Home (subject overview cards)
├── /subjects/                 ← Subject index pages
│   ├── /apache-spark-pyspark/
│   ├── /data-modeling-warehousing/
│   ├── /data-platforms-ecosystem/
│   ├── /generative-ai/
│   ├── /sql-databases/
│   ├── /streaming-event-processing/
│   ├── /python-dsa/
│   ├── /etl-data-engineering/
│   ├── /devops-orchestration/
│   ├── /game-dev-physics/
│   ├── /other-topics/
│   └── /study-plan/
├── /notes/                    ← Individual note pages (flat)
│   ├── /pyspark-shuffle-hash-join-vs-broadcast-hash-join/
│   ├── /data-modeling-master-table-cumulative-table-design/
│   └── ... (140+ pages)
├── /search/                   ← Search results page
├── /tags/                     ← Tag index pages
│   ├── /data-engineering/
│   ├── /study-note/
│   └── ...
└── /random/                   ← "Surprise me" random note
```

### URL Strategy
- **Notes**: `/notes/<slug>/` — flat, stable, shareable
- **Subjects**: `/subjects/<kebab-case>/` — browsable index
- **Tags**: `/tags/<kebab-case>/` — cross-cutting discovery

---

## Visual Design System

### Design Concept: "Technical Depth, Visual Clarity"
A design that feels like a well-crafted technical reference—precise, scannable, respectful of density—with one memorable accent that signals "engineering mind at work."

### Color Palette
| Role | Hex | Usage |
|------|-----|-------|
| **Background** | `#0A0E14` | Deep charcoal (not pure black)—easier on eyes for long reading |
| **Surface** | `#111820` | Cards, code blocks, nav |
| **Surface Elevated** | `#1A2330` | Modals, dropdowns |
| **Text Primary** | `#E8EDF2` | Body text (high contrast, not harsh) |
| **Text Muted** | `#7A8A9A` | Metadata, timestamps, secondary labels |
| **Accent** | `#00D4AA` | **Teal-cyan** — links, active states, key highlights. Chosen: distinct from typical blue/purple tech palettes; evokes "data flow," "pipeline," "terminal success" |
| **Accent Dim** | `#00D4AA22` | Focus rings, subtle backgrounds |
| **Warning** | `#F5A623` | Incomplete sources, deprecated notes |
| **Code Background** | `#080C12` | Inline code, code blocks |

### Typography
| Role | Font | Scale |
|------|------|-------|
| **Display/Headings** | **Space Grotesk** (variable) | Bold, tight tracking (-0.02em). Technical, geometric, distinctive at large sizes |
| **Body** | **IBM Plex Sans** (variable) | 400 weight, 1.6 line-height, 68ch max-width. Readable, neutral, excellent code/number distinction |
| **Code** | **JetBrains Mono** (variable) | 400 weight. Purpose-built for code; clear `0` vs `O`, `1` vs `l` |
| **UI/Small** | IBM Plex Sans 500 | Labels, breadcrumbs, metadata |

**Type Scale** (fluid, clamp-based):
- H1: `clamp(2rem, 5vw, 3.5rem)` / 1.1 line-height
- H2: `clamp(1.5rem, 3vw, 2.25rem)` / 1.2
- H3: `clamp(1.25rem, 2.5vw, 1.75rem)` / 1.3
- Body: `1rem` / 1.6
- Small: `0.875rem` / 1.5

### Layout Principles
- **Single-column reading** on mobile (≤640px)
- **Two-column** on tablet (640–1024px): sidebar nav + content
- **Three-column** on desktop (>1024px): TOC sidebar + content + metadata sidebar
- **Max content width**: 72ch (optimal for code + prose)
- **Spacing system**: 4px base unit; `space-1`=4px, `space-2`=8px...`space-8`=32px

### Distinctive Visual Moments
1. **Subject cards on home**: Each subject gets a subtle gradient top border in accent color—visual "data stream" metaphor
2. **Code blocks**: Subtle line numbers on hover; copy button appears on hover (not always visible)
3. **Wikilinks**: Render as inline pills with subject-color coding, not bare brackets
4. **Frontmatter tags**: Display as clickable chips below title
5. **Mermaid diagrams**: Dark-theme optimized; responsive zoom on mobile

---

## Mobile-First UX Design

### Navigation Pattern
```
┌─────────────────────────────────┐
│  ☰  Data Engineering Notes  🔍  │  ← Fixed header (64px)
├─────────────────────────────────┤
│                                 │
│        Note Content             │  ← Single column, full width
│                                 │
├─────────────────────────────────┤
│  ← Prev    🏠 Home    Next →    │  ← Fixed footer nav (56px)
└─────────────────────────────────┘
```

### Key Mobile Behaviors
- **Swipe gestures**: Swipe left/right for prev/next note in subject
- **Pull-to-refresh**: Re-fetches search index (if updated)
- **Reading progress**: Thin accent line at top of viewport
- **Table of contents**: Bottom sheet (slide up), not sidebar
- **Search**: Full-screen modal with instant results (Pagefind)
- **Code blocks**: Horizontal scroll with scroll-shadow indicator
- **Theme**: Respects `prefers-color-scheme`; manual toggle persists

### Touch Targets
- Minimum 48×48px for all interactive elements
- 8px gap between adjacent targets
- No hover-only interactions

---

## Content Processing Pipeline

### Markdown → HTML Transformations
```javascript
// 1. Frontmatter extraction (gray-matter)
// 2. Wikilink resolution: [[Topic Name]] → <a href="/notes/slug/" class="wikilink" data-subject="spark">Topic Name</a>
// 3. Mermaid: fenced blocks → <div class="mermaid">...</div>
// 4. Code blocks: Prism highlighting + line numbers + copy button
// 5. Tables: responsive wrapper (horizontal scroll on mobile)
// 6. Admonitions: > [!NOTE] → styled callout boxes
// 7. Tags: frontmatter tags → chip links to /tags/
// 8. Internal anchors: heading IDs for TOC + deep linking
```

### Subject Color Coding
Each subject area gets a hue for wikilinks, tag chips, subject index:
| Subject | Hue | Use |
|---------|-----|-----|
| Apache Spark | `#FF6B35` (orange) | Wikilinks, subject card accent |
| Data Modeling | `#4ECDC4` (teal) | |
| Data Platforms | `#6C5CE7` (purple) | |
| Generative AI | `#FFD93D` (gold) | |
| SQL | `#00B894` (green) | |
| Streaming | `#E17055` (coral) | |
| Python/DSA | `#74B9FF` (blue) | |
| Other | `#A29BFE` (lavender) | |

---

## Search Implementation (Pagefind)

### Why Pagefind?
- **Zero server** - static JSON index generated at build
- **~50KB gzipped** - loads instantly on mobile
- **Sub-100ms** search on 140 documents
- **Filters**: by subject, tag, type
- **Highlights**: matched terms in results

### Search Index Fields
- `title` (boosted 3x)
- `subject` (boosted 2x)
- `tags` (boosted 2x)
- `body` (full content)
- `code` (code blocks, lower boost)

### Search UI
```
┌─────────────────────────────────┐
│  Search notes...          ⌕    │
├─────────────────────────────────┤
│  Filters: [Spark] [Modeling]    │
│  Tags:    [study-note] [join]   │
├─────────────────────────────────┤
│  ▸ Pyspark: Shuffle Hash Join   │
│    Apache Spark • join, perf    │
│                                 │
│  ▸ Pyspark: Broadcast Join      │
│    Apache Spark • join, memory  │
└─────────────────────────────────┘
```

---

## Adding New Content Workflow

### For You (Content Author)
```
1. Add .md file to ~/Engineering Docs/<Subject>/<filename>.md
2. Include frontmatter:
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
3. Commit & push to GitHub
4. GitHub Action builds & deploys automatically (2-3 min)
5. Site live at yourusername.github.io/repo-name
```

### Automation Opportunities
| Task | Automation |
|------|------------|
| Frontmatter validation | Pre-commit hook / CI check |
| Wikilink validation | Build-time broken link detection |
| Slug generation | Auto from filename (strip number prefix) |
| Subject assignment | Infer from folder name |
| Tag normalization | Map common variations |
| Search index rebuild | Automatic on deploy |
| Sitemap.xml | Auto-generated |
| RSS/JSON feed | For "recently added" section |

---

## GitHub Pages Deployment

### Repository Structure
```
your-repo/
├── src/
│   ├── _includes/          # Nunjucks partials
│   ├── _layouts/           # Base layouts
│   ├── _data/              # Global data (subjects.json)
│   ├── assets/             # CSS, JS, fonts
│   ├── notes/              # Markdown content (symlinked or copied)
│   └── index.njk           # Home page
├── .eleventy.js            # Eleventy config
├── vite.config.js          # Vite config
├── package.json
└── .github/workflows/
    └── deploy.yml          # Build + deploy to Pages
```

### GitHub Actions Workflow
```yaml
name: Deploy to GitHub Pages
on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20', cache: 'npm' }
      - run: npm ci
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with: { path: '_site' }
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - uses: actions/deploy-pages@v4
```

### Custom Domain (Optional)
- Add `CNAME` file → `notes.yourdomain.com`
- Enable HTTPS in repo settings

---

## Feature Roadmap

### Phase 1: Core (Week 1-2) ✓ **MVP**
- [ ] Eleventy + Vite setup
- [ ] Markdown processing pipeline (frontmatter, wikilinks, Mermaid, code)
- [ ] Subject index pages + note pages
- [ ] Mobile-first responsive layout
- [ ] Dark theme (default) + light theme toggle
- [ ] Pagefind search integration
- [ ] GitHub Pages deployment
- [ ] Basic analytics (Plausible/Umami - privacy-friendly)

### Phase 2: Polish (Week 3-4)
- [ ] Reading progress indicator
- [ ] Table of contents bottom sheet (mobile)
- [ ] Previous/Next navigation within subject
- [ ] "Random note" button
- [ ] Tag index pages
- [ ] Wikilink hover preview (tooltip with first paragraph)
- [ ] Code block copy button + line numbers
- [ ] Print stylesheet (clean PDF export)
- [ ] Keyboard shortcuts (`/`=search, `j/k`=nav, `t`=theme)

### Phase 3: Learning Features (Month 2+)
- [ ] **Spaced repetition**: Mark notes "review later" → localStorage queue
- [ ] **Study sessions**: Timer + focus mode (hide nav)
- [ ] **Progress tracking**: Check off notes per subject
- [ ] **Export**: "Download as PDF" per note or subject
- [ ] **Graph view**: Interactive force-directed graph of wikilinks (D3)
- [ ] **Offline**: Service worker for full offline reading
- [ ] **Annotations**: Highlight + margin notes (localStorage)

### Phase 4: Collaboration (Future)
- [ ] Public comments (Giscus - GitHub Discussions)
- [ ] "Suggest edit" → GitHub PR
- [ ] Shareable deep links with highlighted text

---

## File Structure for Implementation

```
/Users/sumit/obsidian-notes-site/
├── src/
│   ├── _includes/
│   │   ├── head.njk
│   │   ├── header.njk
│   │   ├── footer.njk
│   │   ├── note-meta.njk
│   │   ├── toc.njk
│   │   ├── search-modal.njk
│   │   └── theme-toggle.njk
│   ├── _layouts/
│   │   ├── base.njk
│   │   ├── home.njk
│   │   ├── subject.njk
│   │   ├── note.njk
│   │   ├── search.njk
│   │   └── tag.njk
│   ├── _data/
│   │   └── subjects.json          # Generated at build
│   ├── assets/
│   │   ├── css/
│   │   │   ├── variables.css
│   │   │   ├── reset.css
│   │   │   ├── typography.css
│   │   │   ├── layout.css
│   │   │   ├── components.css
│   │   │   ├── code.css
│   │   │   ├── search.css
│   │   │   └── print.css
│   │   ├── js/
│   │   │   ├── main.js
│   │   │   ├── search.js
│   │   │   ├── navigation.js
│   │   │   ├── theme.js
│   │   │   ├── mermaid-init.js
│   │   │   └── code-blocks.js
│   │   └── fonts/                 # Self-hosted Space Grotesk, IBM Plex Sans, JetBrains Mono
│   ├── notes/                     # Symlink to ~/Engineering Docs
│   └── index.njk
├── .eleventy.js
├── vite.config.js
├── package.json
├── .github/workflows/deploy.yml
└── README.md
```

---

## Estimated Effort

| Phase | Tasks | Estimate |
|-------|-------|----------|
| Setup & Config | Repo, Eleventy, Vite, GitHub Actions | 4-6 hrs |
| Markdown Pipeline | Frontmatter, wikilinks, Mermaid, code | 6-8 hrs |
| Layouts & Styles | Base, home, subject, note, responsive | 8-12 hrs |
| Search | Pagefind integration, UI, filters | 4-6 hrs |
| Mobile Polish | Touch gestures, bottom sheets, PWA | 4-6 hrs |
| Deployment | GitHub Pages, custom domain, CI/CD | 2-3 hrs |
| **Total MVP** | | **~28-41 hrs** |

---

## Questions for You Before Implementation

1. **Repository**: Do you have a GitHub repo ready, or should I create the structure locally first?
2. **Domain**: Custom domain (e.g., `notes.sumit.dev`) or GitHub Pages subdomain (`username.github.io/repo`)?
3. **Analytics**: Privacy-friendly analytics (Plausible/Umami) or none?
4. **Theme default**: Dark-only, or light/dark toggle with system preference detection?
5. **Content sync**: Symlink `src/notes` to your existing folder, or copy files on build?
6. **Priority features**: Which Phase 2-3 items matter most for your study workflow?
7. **Collaboration**: Any interest in public comments (Giscus) or "suggest edit" links?

---

## Next Steps

Once you confirm the direction, I'll:
1. **Initialize the repository** with the complete structure
2. **Build the markdown processing pipeline** (wikilinks, Mermaid, frontmatter)
3. **Implement the design system** (CSS variables, typography, components)
4. **Create all layouts** (home, subject index, note, search, tags)
5. **Integrate Pagefind search** with filters
6. **Configure GitHub Actions** for auto-deploy
7. **Test on mobile** and refine touch interactions

Would you like me to proceed with the implementation, or would you prefer to discuss any aspect of this plan first?