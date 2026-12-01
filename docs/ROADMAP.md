# Roadmap

**Read this first in a new session.** It is the handoff between sessions that
share no context: what is done, what is next, and why.

Check items off **with the date** as you complete them (`- [x] … (2026-09-09)`).
An unchecked box is work not started or not finished — never a box checked
optimistically.

Status legend: `[ ]` todo · `[x] (date)` done · `[~]` in progress · `[-]` cut,
with a one-line reason.

---

## Phase 0 — Foundation

Goal: a fresh clone builds, verifies, deploys, and converts one real file
end-to-end with zero network I/O.

### 0.1 Repo bootstrap

- [x] git init on `main`, `.gitignore`, `.gitattributes` (LF everywhere) (2026-09-09)
- [x] MIT LICENSE (2026-09-09)
- [x] CLAUDE.md — agent entrypoint, invariants, commit rules (2026-09-09)
- [x] `.claude/settings.json` — permissions, format hook, no AI attribution (2026-09-09)
- [x] `.claude/skills/` — add-converter, add-engine, preflight, release (2026-09-09)

### 0.2 Docs skeleton

- [x] ARCHITECTURE.md, ADDING_A_TOOL.md, this file (2026-09-09)
- [x] ADR 0001 client-side only · 0002 MIT + GPL isolation ·
      0003 Workers static assets over Pages · 0004 release-please (2026-09-09)
- [x] CONVERTERS.md, ENGINES.md, THIRD_PARTY_LICENSES.md (headers + empty tables) (2026-09-09)

### 0.3 App scaffold

- [x] Next.js 16 `output: "export"` + React 19 + TypeScript 7 (`tsc`) (2026-09-24)
- [x] Tailwind 4 (shadcn/ui deferred, below) (2026-09-24)
- [x] Biome (replaces ESLint + Prettier) (2026-09-09)
- [x] Vitest (unit + browser mode) and Playwright configs (2026-09-09)
- [x] `package.json` scripts: `dev build typecheck lint test verify` (2026-09-09)
      — `gen` and `sync-engines` land with their scripts in 0.4 and 0.7
- [x] `pnpm verify` green **and idempotent** on an empty app (2026-09-09)
- [x] Playwright `webServer` — deferred to 0.7, needs `wrangler dev` to serve
      `out/` with real `_headers` (a plain static server would not apply them) (2026-09-24)
- [x] shadcn/ui init — hand-written components.json + 8 primitives (2026-09-25)

### 0.4 Core plumbing

One small commit per bullet — these are the contracts everything else hangs on.

- [x] `src/lib/registry/` — `ToolDefinition`, `Category`, format table
      (ext + mime + **magic bytes**, so input is sniffed not trusted) (2026-09-24)
- [x] Worker `lib` setup (ADR-0005: second tsc program, `tsconfig.worker.json`) (2026-09-24): the root `tsconfig.json` has `lib: [DOM, ...]` only.
      `DOM` and `WebWorker` conflict, so worker files need
      `/// <reference lib="webworker" />` or their own tsconfig — decide and
      write it down when the first worker lands.
- [x] `src/lib/engines/types.ts` — `EngineAdapter` / `EngineInstance` contracts (2026-09-24)
- [x] `scripts/gen-registry.ts` + `pnpm gen` — generated barrels, checked in (2026-09-25)
- [x] `src/lib/workers/` — pool, Comlink RPC, lazy module workers (2026-09-25)
- [x] `src/lib/jobs/` — job engine, FIFO queue, progress, zustand store (2026-09-25)
- [x] `src/lib/router/` — capability probes (WebCodecs, SAB, OffscreenCanvas,
      OPFS) and the engine router that reads them (2026-09-24)
- [x] `src/lib/sinks/` — blob sink, streaming ZIP sink (fflate) (2026-09-24)
- [x] UI: dropzone, job card, generated options form (2026-09-25)

### 0.5 First tool end-to-end

- [x] `canvas` engine adapter (2026-09-25)
- [x] `src/tools/image/jpg-to-png.ts` registry entry (2026-09-25)
- [x] Unit tests (registry, router) + browser-mode test (real worker, real canvas) (2026-09-25)
- [x] E2E: single file, and batch of 3 → ZIP, magic-bytes asserted; SW-controlled path covered (2026-09-25)
- [x] `feat(tool): jpg to png via canvas engine` (2026-09-25)

### 0.6 PWA and headers

- [x] `public/_headers` — COOP/COEP + the CSP that makes upload impossible (2026-09-24)
- [x] Serwist SW (post-build injectManifest after CSP injection; precache shell, CacheFirst `/engines/*`) (2026-09-25)
- [x] Offline page (/offline, shown only on real network failure) (2026-09-25)
- [x] Offline E2E: a used tool still converts with the network cut (`e2e/offline.spec.ts`, 2026-09-27)

### 0.7 Infrastructure

- [x] `infra/wrangler.jsonc` — static assets from `out/`, R2 binding,
      `run_worker_first: ["/engines/xl/*"]` (2026-09-24)
- [x] `infra/worker/index.ts` — xl-engine range/cache/R2 handler (~40 lines) (2026-09-24)
- [x] `scripts/sync-engines.ts` — npm → `public/engines/<id>@<ver>/`; >20 MiB flagged for R2 (2026-09-25)
- [x] `scripts/upload-r2.ts` — content-hash-aware upload (2026-09-25)
- [x] `scripts/check-sizes.ts` — core <300 KB gz; fail if an engine lands in a
      core chunk (2026-09-24)

### 0.8 CI/CD

All `uses:` pinned to full commit SHAs. Top-level `permissions: {}`.

- [x] `ci.yml` — verify + gen-drift + size budget (2026-09-24)
- [x] Deploy — moving from `deploy.yml` into a `ci.yml` job that ships the verified build artifact (2026-09-24)
- [x] `release-please.yml` (2026-09-24)
- [x] `codeql.yml`, `dependency-review.yml`, `dependabot.yml` (2026-09-24)
- [x] Issue/PR templates, README, CONTRIBUTING, SECURITY, CODE_OF_CONDUCT (2026-09-24)

### 0.9 Ship

- [x] Public repo ChasingHunter/localvert, first push (2026-09-25)
- [x] Branch rulesets on `main`: force-push and deletion blocked for everyone; CI `Check`, `Build`,
      `Browser and wasm integration` required, admins bypass so direct pushes work (2026-09-25)
- [x] Cloudflare: R2 bucket `localvert-engines`, `production` environment with
      `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID` secrets **(owner)** (2026-09-24)
- [x] workers.dev subdomain registered (needed before the first CI deploy) **(owner)** (2026-09-25)
- [x] First deploy green (https://localvert.chasinghunter.workers.dev); E2E 3/3 against the live URL (2026-09-25)
- [x] Privacy assertion in CI: Playwright fails the run if **any** request
      leaves the origin during a conversion (2026-09-25)

---

## Phase 1 — Images

Goal: the image matrix people actually search for, fast and batched.

- [x] Raster pipeline foundation: decode → transform → encode in one worker (ADR-0007) (2026-09-25)
- [x] Image engines: jsquash jpeg/png/webp/avif/jxl (single-threaded — MT
      variants still open), heic, resvg, utif, psd (2026-09-25)
- [x] Format matrix: jpg · png · webp · avif · jxl (jSquash, MT when isolated) (2026-09-25)
- [x] heic/heif → jpg/png (heic-to; LGPL — record in THIRD_PARTY_LICENSES) (2026-09-25)
- [x] svg → png/jpg (resvg-wasm) (2026-09-25)
- [x] raster → svg trace (@image-tracer-ts/core, MIT; png/jpg/webp → svg) (2026-09-25)
- [x] tiff (utif2), psd (@webtoon/psd) (2026-09-25)
- [x] camera raw (libraw-wasm; glue loaded at runtime; synthetic DNG fixture added) (2026-09-25)
- [x] Compress with a **target size** (binary search on quality) (2026-09-25)
- [x] Resize, rotate, strip EXIF (default on — privacy) (2026-09-25)
- [x] Crop with interactive crop editor (2026-09-25)
- [x] Golden-file tests per codec (perceptual PSNR + size ±25%, not byte-exact) (2026-09-25)
- [x] Batch of 50 images (1600×1200 JPG → PNG → zip): 14.8 s, main-thread JS heap peak 121 MB (budget 400 MB); worker memory not measurable headless (`E2E_SLOW=1`) (2026-09-25)

## Phase 2 — PDF

- [x] merge, split, rotate, delete/extract pages (@cantoo/pdf-lib; ADR-0008
      many-to-one/one-to-many tools) (2026-09-26); reorder (`reorder-pdf-pages`) 2026-09-27
- [x] images → PDF (`images-to-pdf`, @cantoo/pdf-lib, many-to-one) — PDF →
      images is the "Render to image" item below (2026-09-26)
- [x] Compress: ≥40% reduction on an image-heavy fixture (pdf-lib +
      OffscreenCanvas re-encode, not PDFium — ADR-0008's 2026-09-26 update;
      ~91% measured on the browser-test fixture) (2026-09-26)
- [x] Protect / unlock (password, AES-256 via @cantoo/pdf-lib — both
      directions genuinely supported, not just protect) (2026-09-26); password
      required before running, and flatten forms (`flatten-pdf`) 2026-09-27
- [x] Render to image (pdfjs-dist, self-hosted worker + cmaps) (2026-09-26)
- [x] OCR (tesseract.js; self-host traineddata — the default CDN fetch
      violates our CSP, which is the point) — image → text and image →
      searchable PDF (single page) (2026-09-26)
  - [x] Multi-page scanned-PDF → searchable-PDF (`pdf-to-searchable-pdf`: pdfjs
        render → tesseract per page → pdf-lib merge, one composite op) (2026-09-27)

## Phase 2.5 — PDF editor (ADR-0009)

Goal: a Sejda-class editor, fully offline, on PDFium via EmbedPDF v2 (MIT plugins only).

- [x] E0 Spike (go/no-go): EmbedPDF v2 self-hosted wasm, engine in worker, zero CSP
      violations / off-origin requests, open + annotate + export, redaction proven to remove text
      (2026-09-26, GO — see docs/editor/EMBEDPDF_NOTES.md's E0b section)
- [x] E1 Viewer + annotate: /tools/pdf-editor — highlight/underline/strike, ink, shapes, free
      text, images/stamps; undo/redo; save (2026-09-26). First cut was one page at a time on the
      bare `PdfEngine` API; replaced by E1b Unit 2 below.
- [x] E1b Unit 1 (2026-09-26): fixed a core-bundle leak — every `/tools/*` page was shipping the
      full EmbedPDF/PDFium runtime regardless of slug because `AppTool` resolved an app-mode tool's
      component generically at render time. The `app-tool.tsx` rework in this unit's first pass got
      tool pages to 299 KB gz (under the 300 KB ceiling) but did not close the leak: the real cause
      was `src/tools/pdf/pdf-editor.ts` (a tool _definition_, reachable from every server component
      via the `src/tools/index.ts` barrel) containing `app: () => import("@/components/editor/
      pdf-editor-app")`, which makes Next register that client component for every page the barrel
      reaches — not just `/tools/pdf-editor`. Fixed for real (2026-09-26, same day) by making
      `ToolDefinition.app` a plain string id (`AppId`) instead of a loader: a tool definition never
      imports UI, and the id resolves to a real component only inside the new client-only
      `src/components/app-registry.tsx`. Tool pages now measure ~156 KB gz, the home page ~134 KB
      gz; `src/tools/registry.test.ts` scans every tool file for a stray `import(` of
      `@/components/...` to guard the regression. `docs/editor/EMBEDPDF_NOTES.md`'s "E1b Unit 1
      findings" section has a correction note — its original diagnosis (a Turbopack chunking quirk)
      was wrong.
- [x] E1b Unit 2 (2026-09-27): the editor runs on `@embedpdf/core` + MIT plugins — virtualised
      multi-page scroll, zoom (fit-width, +/−, Ctrl+wheel), thumbnail rail, text selection,
      plugin-driven annotations and history, export — on our own PDFium worker. Pages unchanged
      (tools ~156 KB gz, home ~134 KB). Eleven silent-failure gotchas found on the way are in
      `docs/editor/EMBEDPDF_NOTES.md` ("v2 manual plugin composition").
- [x] E2 Signatures (draw/type/upload; opt-in local-only saved signature) + form filling + flatten (2026-09-27)
- [x] E3 Page organizer: thumbnail grid — reorder, rotate, delete, insert blank, insert from PDF
      (pdf-lib `organize` op in a worker, keyboard reorder, local undo) (2026-09-27)
- [x] E4 True redaction (verified by text/image extraction) + sanitize (metadata, JS, attachments)
      — PDFium text redaction plus optional page rasterisation for images/graphics under a box;
      `sanitize-pdf` tool and a "Remove hidden data" export option (2026-09-27)
- [x] E5 Edit existing text: remove original text objects, insert replacement (font substitution
      where glyphs missing; no reflow) (2026-09-27)
- [x] E6 Polish: search, select/copy, shortcuts, touch, print, local draft autosave (opt-in,
      local IndexedDB only) (2026-09-27)

## Phase 3 — Video and audio

- [x] mediabunny (WebCodecs) as the primary path — mp4/webm/mov/mkv, audio extract,
      trim, mute, resize, compress, rotate; large outputs stream to OPFS (ADR-0010)
      (2026-09-27)
- Dropped (owner, 2026-10-06): a 1080p speed benchmark. Speed depends on the visitor's GPU, and we
  aren't publishing a speed claim
- [x] GIF out via gifenc (MIT) instead of ffmpeg — `video-to-gif` (2026-09-27)
- [x] ffmpeg.wasm **fallback only**: avi, wmv, flv input (GPL — isolated
      worker, R2-hosted, consent-gated download, ADR-0002) (2026-09-27)
- [x] Audio: mp3/wav/flac/ogg/m4a/opus, bitrate, sample-rate and channel control
      (mp3 via @mediabunny/mp3-encoder / LAME) (2026-09-27)

## Phase 4 — Documents

- [x] Markdown → PDF (typst.ts 0.7.0 + vendored cmarker 0.1.8 and fonts; gzipped static
      compiler; CSP-safe glue patch, ADR-0011) (2026-09-27)
- [x] Office → PDF via LibreOffice wasm (~74 MB gz, R2-hosted, **opt-in download gate**,
      MPL-2.0; CSP-safe embind patch + pthread pool fix, ADR-0012) (2026-09-27)
- [x] Text-ish conversions: csv/json/yaml/xlsx shipped (`data` engine:
      papaparse/yaml/read-excel-file/write-excel-file — json-to-yaml,
      yaml-to-json, json-to-xlsx, xlsx-to-json, csv-to-json, json-to-csv,
      csv-to-xlsx, xlsx-to-csv). Unblocked by a registry change: csv/json/
      yaml are `FormatSpec.text` formats, identified by extension with a
      NUL-byte guard instead of magic bytes (2026-09-27)

## Phase 4.5 — Popular conversions + compression (v0.3.0)

- [x] Audio/video pages: mp4/mov/webm → mp3, aac/opus/wma → mp3 (wma via ffmpeg, consent-gated),
      m4a/flac → wav (2026-09-28)
- [x] Images: gif, bmp, ico in and out (+ jpg/png → gif/bmp/ico) — 11 tools (2026-09-28)
- [x] PDF: pdf → text, jpg/png → pdf pages, watermark, page numbers (2026-09-28)
- [x] Compression done right (ADR-0013, 2026-09-28): lossless by default where possible — compress-png
      (oxipng lossless / image-q palette), jpg/webp modes (lossless strip, visually lossless,
      target size; never larger than input), compress-pdf lossless mode, compress audio
- [x] PDF → Word, layout approximate and text-only for now — pdf.js structure extraction + our own
      docx writer, since LibreOffice here imports PDFs into Draw only (ADR-0014); TXT/HTML/EPUB → PDF
      via LibreOffice (EPUB unpacked to HTML first) (2026-09-28)
- [x] (2026-10-02) PDF → Word images via PDFium: inline between paragraphs, JPEG passthrough,
      a note when pictures are left out (ADR-0014 addendum)
- [x] (2026-10-02) Curated two-step tools instead of generic chaining (ADR-0015 addendum): word, powerpoint
      and excel to jpg, csv to pdf, heic and tiff to pdf, wmv/avi/flv to mp3, heic/avif/gif/svg to webp;
      the picker lists extract-audio's wav/m4a/ogg outputs

## Phase 5 — Polish

- [x] Universal converter UX (owner request 2026-09-27; shipped 2026-09-28, ADR-0015 — From/To
      pickers + drop-any-file, accessible combobox, axe gate in e2e): one entry point — drop any file,
      input format auto-detected, "Convert to [dropdown of every reachable output]" + Convert;
      "From [format] → To [format]" pickers for people who start from the format; instant
      search across all tools; categories as secondary navigation. Per-pair pages stay (SEO)
      but share the same component. Accessibility first (keyboard, screen readers, contrast).
      Research existing converter sites for patterns.
      Owner direction (2026-09-28): the core problem is _finding_ the right tool among 120+ —
      both entry flows are wanted: "From [format] → To [format]" pickers (pick, go) and drop any
      file → detected format → pick output. UX + accessibility are the top priority; learn from
      existing converter sites, then design our own (ADR-0015). Same-format actions (compress,
      resize, rotate, crop, merge…) need a first-class place too. Target: v0.4.0.
- [x] Full visual redesign of the site (ADR-0016, 2026-09-28): warm paper + sea-green accent,
      Fraunces/Figtree self-hosted, sentence converter hero, light/dark + toggle, human copy pass
      over every tool description (tested), tool/category/editor pages restyled
- [x] Category pages offer only their own formats (2026-09-29)

**Before cutting v0.4.0** (owner, 2026-09-29; positioning research of 2026-09-28: keep one site,
one repo, one engine; make PDF a front door, not a separate product):

- [x] Own domain: https://localvert.dpdns.org (2026-09-30). The workers.dev address keeps serving
      too (owner's choice); absolute canonicals, sitemap and robots point at the domain
- [x] (2026-09-30) PDF hub at /pdf: its own hero ("Every PDF tool you need. Your file never leaves your
      device."), editor up front, tools grouped Organize / Optimize / Convert / Edit / Security
- [x] (2026-09-30) Home page leads with the promise ("Convert, compress and edit files without uploading
      them. Everything runs in your browser, even video."), then the picker, then categories
- [x] (2026-09-30) "Make a file smaller": /compress hub (picker already offers Compress as an action)
- [x] (2026-09-30) Trust and comparison pages (/privacy, /vs/ilovepdf, /vs/smallpdf, /vs/vert): "check for yourself that nothing uploads", /vs/ilovepdf,
      /vs/smallpdf, /vs/vert
- [x] (2026-09-30) Further UX changes: a /vs comparison index, Popular tools on every category
      page, a Compress menu and a search box in the header
- [x] (2026-09-30) UX audit of every tool, then its "Do" items: plain option labels and errors, quality
      as a percent, the saving on compress results, "Run again with new settings", resize by percentage,
      a trim preview for video tools, image thumbnails in the PDF order list, and Recommended as the
      Compress PDF default (ADR-0017 addendum)
- [x] (2026-10-01) AEO and SEO: structured data and a short FAQ on tool pages, llms.txt. Format
      explainer pages deferred until one has a real search question behind it
- [x] (2026-10-01) HEIC and RAW fixed in production (engine code called `new Function`, blocked by
      the CSP); the build now fails if any shipped script does that

- Dropped (owner, 2026-10-01): i18n. Not worth the upkeep for this product; the site stays English.
- [x] (2026-10-01) Installable app with `file_handlers` and `share_target`: open files from the OS or
      the share sheet (ADR-0018)
- [x] (2026-10-01) /storage page: downloaded converters with sizes, remove one or all, persistent storage
- [x] (2026-10-01) Accessibility pass: Lighthouse a11y, best practices and SEO 100 (noindex pages aside),
      desktop performance 98-100, mobile 90-99
- [x] (2026-10-02) Zod off the main thread on tool pages (ADR-0019): tool pages 161.2 KB, mobile
      Lighthouse 92-94 (was 83-91). The rest of the gap is React/Next evaluation under the 4x throttle;
      not worth chasing further
- [x] (2026-10-01) Per-tool SEO pages generated from the registry: metadata, canonical, FAQ and
      JSON-LD on every /tools/<slug> page, plus sitemap and llms.txt

---

## Decisions still open

- TypeScript 7 (tsgo) friction: if it bites, pin 5.9 and write an ADR
