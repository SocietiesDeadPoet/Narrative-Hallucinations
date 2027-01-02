# Narrative Hallucinations

**Alpha 4.1 · Visual Diffusion** · MadHouse Creations

*Don't just imagine the world. Rewrite its rules.*

Narrative Hallucinations is a free, browser-side creative prompt designer. Combine character references, glyph specimens, visual direction, artistic techniques, culture, narrative and world interaction. The application does not generate images or make calls to an AI provider.

## Alpha 4.1

- Optional modules start off on a fresh project and after **Reset**. A blank mood slot starts unchecked. Choosing a mood activates it. Saved setups and presets can explicitly enable modules. Core identity, anatomy, visual quality and typography anti-repetition safeguards remain in place.

- Add **Street Art** under **Art movements**. **Street Art Substyle** defaults to **Wall Mural** and **Mural Content** defaults to **Combined influences**. Select **Biblical influence** to put the approved passage or visual theme on the wall. Scripture approval and restrictions on visible wording still apply.
- **Character / World interaction** shifts the lead from passing by to observing, examining, contributing and creating. At 85% the prompt assigns the artist role in 75% of draws. At 100% the lead creates the work unless explicitly directed otherwise. Wheatpaste uses a pasting action. The role never adds a character. Use **New variation** for a fresh unlocked draw. JSON preserves random settings and their draws. A prompt TXT restores the displayed mural choices.

- Choose **Starter preset → Extreme Chiaroscuro** for a 3:2 portrait with dramatic lighting and one fresh question on the left. All ten style influences work with any character or without a sheet. Leave **Scene direction** and **Fixed details across scenes** blank for a random scene, or enter your own directions. The preset preserves both fields. **New variation** rerolls the unlocked pose while keeping the lighting and layout.

- Choose **Gilded Ink Gothic** or **Cosmic Decay** under **Starter preset** to load a coordinated set of adjustable influences. Both retain scene directions, camera, palette restrictions, locked styles and existing visual effects. For just the style, add it under **Art movements**. Find the separate finishes, textures and palettes in **Media and techniques → Ink, pigment and surface**.
- Under **Character, camera & composition → Material deterioration**, select a surface effect, choose **Character only**, **World only** or **Character and world**, and set intensity from 0 to 100%. The default is off. Switching off or setting zero omits this instruction. A JSON backup preserves inactive choices and locks.
- Use **Ink Bleeding** for feathered ink or **Pigment Bleeding** for gravity-driven streaks. As deterioration they weather surfaces. As **Visual diffusion** effects they spread between forms. Either module works independently.

- Under **Creative direction & surrealism**, use **Surreal manifestation** with the Narrative symbolic engine. The dice choose one of 12 ways the impossible can happen while leaving the setting and characters alone. Each roll differs from the current choice. Lock the row to keep it during global randomization. Previewing, copying and downloading reuse the same roll. Roll again for a new prompt.
- Sequential comics with shared continuity carry the change into the final beat. Explicit scene, panel and reveal directions take priority. **Generator choice** restores the open-ended behavior of earlier configurations. Older JSON backups use that setting until you choose or roll a manifestation.

- Under **Character, camera & composition**, enable **Visual diffusion**. Global intensity sets how much of the scene changes. Off and 0% leave diffusion out of the prompt.
- Use **+ Add mode**, **+ Add medium** or **+ Add effect** to combine choices in one transition. For example, blend Material and Environmental with Typography and Liquid and ink, then combine Seamless transition with Particle Dispersion. Hybrid still lets the generator mix modes.
- Set each layer's influence independently from 0 to 100%. They do not need to total 100%. Zero mutes a layer. The dice beside a choice or slider randomize that control. A lock protects both from randomization. Use × to remove a layer. JSON backups keep muted layers and locks. Text prompts include only active choices.
- **Transformation sheet** supports 5 to 24 stages in a single 16:9 or 3:1 scene. Give the initial and final forms or use reference sheets. Enabling comics switches off transformation sheets and vice versa. Both keep their settings.
- **Comic Module** keeps scene, page and panel directions in a separate section marked for drawing only. Put dialogue or captions that must appear verbatim in **Exact story text**.
- With random typography, choose **Caption voice** and **Maximum words per caption**. A zero leaves length to your directions. With **Narration** set to **Boxes**, pick a fixed count or turn on **Random multiline captions** and set the maximum boxes per panel. Each box gets its own word limit across all lines.
- The exported prompt asks the generator to draft original narration, check point of view and length, and rewrite any generated lettering that copies staging notes. This runs as an instruction to the generator. NH cannot inspect its private draft or verify the finished image. Exact wording, approved quotations, silent pages and spelling approval retain priority.
- In **Media and techniques**, look for **Dramatic light and surface**. The original Chiaroscuro, Tenebrism and Sfumato remain in Painting techniques.
- **Noir wardrobe** works independently of noir lighting and palette. Off leaves clothing alone. Partial adapts selected garments. Full rebuilds every clothed identity’s complete outfit in 1920–1933 fashion, including the silhouette, regardless of the original era. If the sheet says not to change the clothing, Noir wardrobe won’t change it. A lock on one item protects only that item. A picture or description alone doesn’t lock clothing. Older prompts and saves retain the coverage setting. The separate tailoring styles now live in [Noctune Fashionations](https://societiesdeadpoet.github.io/Noctune-Fashionations/).
- Manual unlocked X/Y axes each have a 50% chance of changing during global randomization. Individual dice, Random Placement and Center All remain separate.
- Existing 4.0, 3.0 and 2f settings remain readable. Use JSON to retain inactive values and locks.

## Quick start

1. Open the app on GitHub Pages or download the repository and open `index.html`.
2. Choose Beginner or Expert, a starter preset, and a target model. Adjust and lock any creative choices you want to preserve.
3. Select artistic influences and their strengths. A disabled module or zero strength contributes no additional influence.
4. Choose exact display text or scene-generated text, output format, and export structure.
5. Copy the prompt and attach identity and optional glyph references to your image-generation tool. Describe reference roles by content, not filename. Supplied character identity sheets automatically override an environment/typography-only setting: every distinct referenced character must appear once unless the generation request explicitly excludes them. Glyph specimens alone do not activate character-driven composition.

Hover, focus or tap the gold information icons for guidance.

In Artistic movements, media & rendering, Anime and Comics uses one master switch, an overall strength, and weighted specific types. The default style applies only when no specific types are active. Off disables the whole module without deleting its selections. Older separately enabled anime catalog settings migrate to the unified switch.

With manual composition off, NH chooses placement, camera, framing and motion for a single scene. The final frame check repeats these choices. Explicit directions, continuity and anatomy take priority. Use New variation to change the automatic choices.

In Composition and camera, enable Random Placement to delegate each unlocked X/Y axis independently, or Center All to temporarily set both anchor pairs to 50/50. The toggles are mutually exclusive. Turn either off to restore your manual positions; 50% is exact center in manual mode. JSON settings preserve both the mode and the underlying sliders and locks.

The creative workspace groups the original controls with their corresponding 3.0 additions: creative direction and surrealism; character/camera/composition; typography and font interactions; art/media/rendering; fantasy and science fiction; cultural fusion, patriotism, factions and historical eras; and export/configuration. Each area can be collapsed or reached from the section navigation. Grouping does not change prompt rules or saved settings.

## Comic Module

Open **Comic Module** in the Creative workspace sidebar and enable it. Choose a panel count or let the image generator choose. Give each panel its own action in reading order. The canvas ratio applies to the whole page. Anime and comics still controls the art style separately.

Use **Limit what readers see** for spoiler-sensitive scenes. Specify permitted details per character and panel, including anything hidden in reflections. Turning the module off also turns off its reveal limits. For a series, update the page number and continuity record after each approved page.

Keep the main typography settings, choose Exact for comic-specific wording, or choose None for a silent page. Upload a TXT with a marked comic selection to resume its active fields. Save a JSON backup to retain hidden beats and disabled controls as well.

Under **Words and lettering**, **Spell Check** asks a chat generator to check visible text and pause for suspected typos before drawing. **Auto-Correct** turns on Spell Check and offers numbered suggestions, **Keep as written**, or a spelling you supply. Reply in the same chat. Only approved changes apply. Both controls start off and are omitted on silent pages. These instructions require a generator that can ask questions. Check the finished lettering for rendering errors before posting.

## Chromatic studio layout

The 4.0 interface uses a prismatic midnight palette, color-coded creative sections, and a split desktop workspace with the starting controls and navigation in a left rail. Smaller screens retain a responsive single-column layout. All generation settings, locks, exports and saved configurations are unchanged.

## 4.0 stabilization

- **Setting family** defaults to **Independent RANDOM**. The image generator chooses a location each time you use the prompt. Choose a family to narrow the possibilities, or name a place in **Scene direction** or **Fixed details across scenes** to keep it. Dystopian pressure adapts to the chosen place. Reusing a prompt allows variation but cannot guarantee a different image every time.
- Importing an older TXT or JSON keeps the selected family and explicit directions while dropping the old automatic location. Export a fresh prompt to apply this change. Previously downloaded prompts and original gallery exhibits stay unchanged.
- Independent RANDOM pose receives a separate anatomy-compatible staging cue. Specific selected poses and explicit scene directions take precedence. Reference sheets provide identity, equipment and morphology, not a reusable pose or composition.
- Random title mode requests a fresh title for the scene; reference names, titles and labels are not allowed as shortcuts. EXACT wording stays unchanged.
- Multiple views of one identity are not additional characters. Distinct referenced identities, including companions, remain separate; explicit requests for distinct narrative incarnations are respected.
- Scripture verification and approval happen in the AI conversation before the artwork is generated. The Biblical Influence module remains visual-only unless text is independently authorized.
- Alpha 2f is retained in Git history rather than the live preset/export menu. Previous configuration versions and share links still import.

These are improvements to the prompt compiler and application behavior. An external image model may still disregard a prompt, so they do not guarantee perfect artwork on every generation.

## Creative Convergence

- 249 catalog entries across art movements, media, techniques, surrealism interpretations, fantasy, science fiction, cultural fusion, anime/comics and typography; searchable and expandable with custom entries.
- In Narrative symbolic mode, Cinematic / Surreal sets the relative emphasis of the action and the impossible event. At 70/30 the event supports the action. At 55/45 they have nearly equal emphasis. Surreal intensity stays independent. Scale Distortion asks for two scales joined by a continuous change on one form.
- Effect sliders work independently. Hover over a style slider to see its strength. At 0% the effect is off. From 1–25% it is subtle but visible, 26–50% clear, 51–75% prominent, 76–90% major, 91–99% dominant within its scope and 100% at full strength within its scope.
- From 76% up, the prompt asks for a visible consequence. For example, strong dystopian pressure should limit a choice or access, and strong horror should show what is at risk. Rendering styles shape detail within their assigned area. Camera coordinates, balances, mix ratios, character identity and approved wording retain their own rules. Image generators may still miss instructions.
- Five distinct surrealism interpretations, plus a descriptive biomechanical nightmare subgenre. Symbolic atmospheric surrealism is a starter preset inspired by cross-platform experimentation.
- Historical warfare eras and fictional faction/cast completion for the optional patriotic module.
- Per-font roles, reciprocal typography direction and glyph property transfer. Existing Alpha 2f constraints remain in force.
- Social media composition presets, custom ratios, preview, and multi-platform prompt downloads.
- Creative starter presets, including Happy Little Landscapes; the selected preset remains visible after application.
- Accessible/Expert language, full master, model-adaptive, modular, selection, JSON and JSON exports. Model adapters are experimental writing formats, not empirically validated optimizations.
- Reference contracts, pre-flight warnings and troubleshooting. Actual images and dimensions depend on the chosen model.
- Named browser-local configurations, downloadable JSON, share links and Alpha 2f text-prompt migration.

## Export and import

**Optimized master** is the default. It combines selected values with the applicable rules for the chosen engine, title mode, cast, mood, color mode, wardrobe, anime and homeland settings. Explicit Off values stay visible. Identity, materials, anatomy, body-local motion, camera, typography and equipment safeguards remain active. Re-export after changing controls. If a source section changes, the compiler keeps its original wording until the condensed rule is reviewed.

**Prompt Integrity Protocol V1.0** is always included in every generated prompt, including all export formats, reference contracts, isolated repair prompts, image analysis instructions, and Character Genesis full/selection exports. It preserves fixed styles, identities, parameters and app-randomized values while leaving delegated choices open. Only an explicit user instruction may override a restriction; the affected restriction is disclosed and unrelated settings remain intact. This is a prompt-level instruction, not an enforcement mechanism for external AI systems. Settings JSON remains unmodified.

If the brief version of Optimized master still exceeds 32,000 characters, NH makes one more pass over built-in creative, world, camera and typography guidance. This also applies when Expert Full master falls back to Optimized master. The pass leaves the selection block, user text, character contract, anatomy, grip, Scripture and visual quality checks intact. If the result is still too long, the export controls stay disabled. The full reference archive remains unchanged.

**Copy prompt** and **Download prompt TXT** use exactly the preview. The counter checks each prompt against 32,000 Unicode characters. If a prompt is too long, both actions pause and the editor shows how much to remove. It never cuts the prompt or changes formats automatically to fit the limit. Select a shorter format or edit the inputs. Other tools may impose different limits. In multi-platform collections, use one section at a time.

**Full master** in Expert mode retains the detailed rules for reference, with the 4.0 world-diversity correction. Oversized reference versions have a separate archive download. Alpha 2f is no longer selectable in the live interface; historical versions remain in repository history. Old Alpha 2f configurations migrate to Optimized master without losing compatible settings. Model-adaptive, Modular and Selection only are shorter options. Switching format preserves your controls.

**Save settings JSON** keeps the complete configuration and locks separately. Use it when you want to continue editing. Prompt TXT restores compatible base settings only. Older files with embedded NH_CONFIG_JSON data still load. Share links include typed settings and exclude reference images. Share private text only when intended.

## Development and testing

No installation, database, account or build step is required. Keep the app files together, including `index.html`, `catalog.js`, `convergence.js`, `convergence.css`, `prompt-integrity.js`, `genesis.html` and existing `assets/`. Run `node test-engine.cjs` for the dependency-free engine smoke test. This uses a minimal DOM harness, not a full graphical browser. Manual graphical/browser and cross-model image generation tests are still needed.

The original Alpha 2f anatomy, visibility, reference-pose and equipment contact rules remain active. No open-source software license has been selected yet. Use your own or authorized reference assets; style entries describe techniques and genres rather than implying affiliation with named artists or franchises.

Community gallery and future Character Genesis, Poetic Hallucinations and audio/visual translation modules remain future work.

See [CHANGELOG.md](CHANGELOG.md).


## Hall of Illusions

[Explore the curated prompt gallery](https://societiesdeadpoet.github.io/Narrative-Hallucinations/hall-of-illusions/). Public exhibits have their own shareable URL, original prompt TXT, artwork, optional restorable NH settings, and a landscape social preview. The existing personal generation archive remains private and browser-local.

To publish another **explicitly selected** artwork and prompt, run the publishing helper in a local repository checkout (requires Python 3 and ImageMagick 7):

```sh
python scripts/publish-illusion.py --title "Artwork title" --image artwork.png --prompt original.txt --category "Horror" --description "A short description" --settings settings.json
```

The optional settings file is the NH settings JSON export; omit it when unavailable. The helper copies the original prompt unchanged, creates a web-display image and a 1200 × 630 share preview, and generates the gallery listing and entry page. Review the generated pages and artwork before committing the updated gallery to the repository. No public upload or GitHub credentials are exposed through the browser.
