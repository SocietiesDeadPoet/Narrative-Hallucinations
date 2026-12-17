# Narrative Hallucinations

**Alpha 3.0 — Creative Convergence** · MadHouse Creations

*Don't just imagine the world. Rewrite its rules.*

Narrative Hallucinations is a free, browser-side creative prompt designer. Combine character references, glyph specimens, visual direction, artistic techniques, culture, narrative and world interaction. The application does not generate images or make calls to an AI provider.

## Quick start

1. Open the app on GitHub Pages or download the repository and open `index.html`.
2. Choose Beginner or Expert, a starter preset, and a target model. Adjust and lock any creative choices you want to preserve.
3. Select artistic influences and their strengths. A disabled module or zero strength contributes no additional influence.
4. Choose exact display text or scene-generated text, output format, and export structure.
5. Copy the prompt and attach identity and optional glyph references to your image-generation tool. Describe reference roles by content, not filename. Supplied character identity sheets automatically override an environment/typography-only setting: every distinct referenced character must appear once unless the generation request explicitly excludes them. Glyph specimens alone do not activate character-driven composition.

Hover, focus or tap the gold information icons for guidance.

The creative workspace groups the original controls with their corresponding 3.0 additions: creative direction and surrealism; character/camera/composition; typography and font interactions; art/media/rendering; fantasy and science fiction; cultural fusion, patriotism, factions and historical eras; and export/configuration. Each area can be collapsed or reached from the section navigation. Grouping does not change prompt rules or saved settings.

## Creative Convergence

- 212 catalog entries across art movements, media, techniques, surrealism interpretations, fantasy, science fiction, cultural fusion, anime/comics and typography; searchable and expandable with custom entries.
- Independent influence strength, module toggles, individual randomization and locks. Artistic rendering is independent of character anatomy.
- Five distinct surrealism interpretations, plus a descriptive biomechanical nightmare subgenre. Symbolic atmospheric surrealism is a starter preset inspired by cross-platform experimentation.
- Historical warfare eras and fictional faction/cast completion for the optional patriotic module.
- Per-font roles, reciprocal typography direction and glyph property transfer. Existing Alpha 2f constraints remain in force.
- Social media composition presets, custom ratios, preview, and multi-platform prompt downloads.
- Nine creative starter directions plus Happy Little Landscapes and original Alpha 2f.
- Accessible/Expert language, full master, model-adaptive, modular, selection, JSON and original Alpha 2f exports. Model adapters are experimental writing formats, not empirically validated optimizations.
- Reference contracts, pre-flight warnings and troubleshooting. Actual images and dimensions depend on the chosen model.
- Named browser-local configurations, downloadable JSON, share links and Alpha 2f text-prompt migration.

## Export and import

**Full master + Expert** keeps the original comprehensive master instructions, with new explicit creative overrides. Choose **Optimized master** to consolidate repeated instructions and compile the applicable engine and style modules from the selected configuration. It retains the character-reference override, anatomical inventory/visibility, body-local roots, fresh articulation, equipment support and contact, all applicable creative settings, and exact text. Full master and other export formats remain available unchanged. Optimized master uses one detailed wording independent of Prompt language, and preserves the full canonical text of enabled optional style modules, except mutually exclusive inactive variants. Re-export after changing a module; use Full master if manually overriding disabled modules after export. Actual image-model results and timing are not guaranteed. If the canonical source changes, the optimized compiler retains the changed section verbatim instead of silently dropping new rules. Choose **Model-adaptive** for shorter instructions or **Modular** to copy sections. Accessible language compresses the lock wording without intentionally relaxing the rules. **Legacy Alpha 2f** omits new controls.

Download the text export to include reversible configuration metadata; copied model prompts omit that metadata to reduce length. JSON preserves all configuration fields and locks. Import older Alpha 2f text prompts to restore compatible settings, with new controls at default. Model-adaptive and full exported text may also be loaded using their compatible selection lines, but JSON/downloaded files are the exact restore path. Share links contain typed settings, not reference images; do not share private text or settings unintentionally.

## Development and testing

No installation, database, account or build step is required. The four source files (`index.html`, `catalog.js`, `convergence.js`, `convergence.css`) and existing `assets/` are required. Run `node test-engine.cjs` for the dependency-free engine smoke test. This uses a minimal DOM harness, not a full graphical browser. Manual graphical/browser and cross-model image generation tests are still needed.

The original Alpha 2f anatomy, visibility, reference-pose and equipment contact rules remain active. No open-source software license has been selected yet. Use your own or authorized reference assets; style entries describe techniques and genres rather than implying affiliation with named artists or franchises.

Community gallery, comic page layout and future Character Genesis, Poetic Hallucinations and audio/visual translation modules remain future work.

See [CHANGELOG.md](CHANGELOG.md).
