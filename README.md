# AGenCode

A local, buildless project website suitable for GitHub Pages. Open `index.html` directly or serve this directory with a static HTTP server. No service credentials, remote application, build system, or CDN is required. Nothing has been uploaded.

The page contains six sections:

1. A four-quadrant animated teaser, matching `paper/figures/ZeLow-Code_teaser_v11.png`: dexterous grasping, bimanual lifting, in-hand manipulation, and locomotion / loco-manipulation.
2. Five development-cycle cases with automatic, pausable highlighting and source evidence.
3. Five video / source walkthroughs. Manipulation phase times use recorded trajectory phases where available; continuous-controller chapters are explicitly explanatory, not Python execution traces.
4. Development-to-held-out video galleries, with immutable-policy identity and per-record split information.
5. Code vs. Neural Networks: one grouped success-rate bar chart covering grasping and the in-hand average plus four shape families, with source records and protocol scope.
6. Real-world deployment: 47 successful-object clips and a separate window with 3 unsuccessful-object clips.

Brand colors sampled from the paper teaser: `#1261f9` (Ze / grasping), `#00adb5` (Low / humanoid), `#ff9800` (Code / in-hand), `#11b967` (bimanual), and `#4e6478` (hyphen). The public-facing name is AGenCode (A in `#d9363e`, Gen in `#1261f9`, Code in `#ff9800`; the hero word "agents" uses agent red `#d9363e`); its header, central title, footer and code-symbol favicon use this palette. Original artifact filenames and repository identity are retained for provenance.

Dexterous-grasping DEV and HELD media share the same XHand visual meshes, materials and hand–object camera framing. Teaser videos retain white backgrounds with warm-orange objects. Grasping, bimanual and humanoid body videos use the black background and blue-black checker surfaces from `reports/task_closeups_dark_20261208`; grasping and bimanual videos restore the table, and humanoid videos restore the ground. The twelve HELD examples retain their original batch and outcomes; the display update does not define a new aggregate evaluation.

`content.js` is generated from local experiment artifacts by `../scripts/build_website_content.py`. `assets/evidence/` contains compact evidence extracts; `asset-provenance.json` binds copied media and source files to their SHA-256 hashes. The site uses ordinary relative paths and runs under `file://`, including its interactions.

The imported in-hand and Line-A packages do not include full original agent conversations. Their development cases are labelled artifact-supported reconstructions. Line-A is the original simulator-based SamplingMPC controller (replanning during execution, slower than real time in these recordings), not the later simulator-free Fable run. BOX-S is distinct from the randomized ground-pickup box-carry task.

The project is a standalone local Git repository. Before any eventual public release, review the final paper, media permissions, and package notices; raw motion datasets and simulator assets are not included here.

The bimanual split is inherited from source scenes, not disjoint base-object geometry. The originally shown DEV scene 00039 and TEST scene 00000 share base shape `00027df0d905…`; their different source scales become the same size after 30 cm normalization. The gallery labels scenes and shows base-shape identifiers explicitly.

The split audit in `assets/evidence/dataset-splits.json` verifies zero shared base-shape IDs for Scaling 10k (7,949 DEV / 1,935 HELD base shapes). The original TRO and derived bimanual splits share 424 base shapes, involving 9,540 of 20,000 test scenes.

Appearance update 2026-12-09: the bimanual teaser uses the large cup-like HELD scene 03663 and the solid-block DEV scene 00005. Teaser bindings are independent of the synchronized code walkthrough, so its measured phase boundaries are unchanged. `../scripts/publish_website_style_20261209.py` applies the verified appearance overlay while preserving the content snapshot and prior user edits. Saved trajectories were replayed without physics; in-hand uses identical-policy, identical-scene camera-only reruns with matching outcomes and duration.

In-hand body videos now use a blue checker backdrop (2026-12-09). Only simulator-segmented background pixels are replaced; black Allegro visual meshes and warm-orange objects retain their original rendering. The 16 matched-scene recordings retain policy hashes, outcomes, frame counts and timings. The white teaser backgrounds are unchanged.

Opening update 2026-12-09: three takeaways introduce agent-designed development without a task-specific harness, frozen-policy generalization, and code-versus-neural performance on evaluated tasks. The page uses a larger opening statement and accented section titles; the existing media, policy bindings and experimental outcomes are unchanged. Heading hierarchy and concise section entries were informed by https://robot-agent-exploration.com/ (viewed 2026-12-09).

Gallery update 2026-12-09: each task has independent training/development and held-out carousels, inspired by the demo windows at https://dexjoco.github.io/. The 62 original videos remain available through arrows, position buttons, keyboard controls and native touch/trackpad scrolling. Hidden slides are inert; departing videos pause. The two windows stack on mobile and preserve their selection on resize. No automatic slide advancement.

Carousel visual language follows this site: the existing white surfaces, ink/muted text tokens, fine borders, rounded frames and per-task accent colors. External references inform interaction only; no external theme, font or stylesheet is imported.

Real-world update 2026-12-09: `realworld.js` and `assets/evidence/real-world-selection.json` bind 50 object IDs to audited batch/trial numbers and original recording intervals. The 47/50 statistic means success at least once across attempts, not first-attempt success. All 50 external-camera videos are available. Supplementary `5.mp4` supplies O09 (white cow, 12/08 #50) and O12 (yellow elongated fruit, 12/08 #47), visually matched to the selected audit objects. Camera and telemetry timestamps are not synchronized. Source footage comes from `../real_world_exp/grasping`. Clips are 960×540 (16:9), H.264 MP4, 30 fps, BT.709 SDR; the HLG MOV is tone-mapped, audio and source metadata are removed. Source playback speed is preserved. Successful clips end just after the final lift, omitting prolonged holding; within-episode retries preceding that lift are retained. Outcome labels refer to the full audited episode.

Use `../scripts/export_real_world_grasping_20261209.py` to regenerate media from `../reports/real_world_grasping_video_selection_20261209/selection.json`. Source time alignment is approximate and visually checked, not suitable for precise latency analysis. The success rail displays 5 cards on desktop, 3 on tablets and 1–2 on phones; the failure rail displays 3 on desktop. Both support arrows, native swipe and keyboard navigation. Each video can be opened in a larger dialog; only one real-world clip plays at a time.

Training/test window update: each side now displays two videos simultaneously on desktop, with arrows moving by two clips and a visible-range counter. Narrow screens (≤760 px) retain one video per window. All 62 recordings remain accessible; odd-length sets show the final two clips together.

Comparison update 2026-12-11: section 04 uses the TEST columns of the current paper tables in four task-colored cards: dexterous grasping (Code, RL, TROGrasp++), bimanual lifting (Code, RL), in-hand manipulation (Code/HORA average and four shape families), and humanoid (motion tracking and box carry, Code/SuperMimic). Humanoid has keyboard-accessible success-rate/MPKPE tabs. Success axes start at zero with a common 0–100% scale; MPKPE uses a separate centimetre scale. Values retain the paper’s rounding. The public section contains no source links or download/details controls. Internal provenance is retained in assets/evidence/code-vs-neural-networks.json. Regenerate from the repository root with python3 scripts/build_website_comparison_20261211.py.

Comparison styling: grasping uses blue and in-hand uses orange, matching their task sections. Code bars use the main task color and Neural Networks bars the corresponding light tint. The page omits the details control, download link and single-policy caption; exact provenance remains in the evidence JSON.

Bimanual walkthrough update 2026-12-09: section 3 now uses the same large-cup HELD execution (03663) as the teaser, rendered with the body section’s dark background and checker table. Chapter times are read from that execution’s recorded phase boundaries; policy source and excerpts are unchanged.

Filtered test membership: bimanual uses 10,140 test instances and grasping uses 18,200. Recorded media and illustrative walkthroughs retain their existing policy identities. The section shows test-set scores only. Its subtitles use instance count and robot name; baseline names appear in the in-hand and humanoid neural-network legends. Chart footnotes are omitted. Humanoid’s 300 test instances comprise 200 motion-tracking and 100 box-carry instances.

Instance descriptions use a consistent training/test split plus changed or shared task parameters. Success rates are omitted from these descriptions. Humanoid MPC execution notes appear separately below the video windows.

Color system: task identity retains blue (grasping), green (bimanual), orange (in-hand), and teal (humanoid). Story accents are independent: warm coral links takeaway 1 to development and code walkthroughs; indigo links takeaway 2 to generalization and real-world deployment; pink links takeaway 3 to the code/neural comparison. Story colors apply to section headings and takeaway cards, task colors to task names, task controls and chart groups. Training/test dots use neutral fill/outline. Brand lettering retains its requested palette.

Semantic palette update 2026-12-09: `theme.json` is the source of truth for the Vibrant Light theme. It defines seven OKLCH hue families with eight shared lightness/chroma levels, task/story assignments, neutral colors and role mappings. Out-of-sRGB colors reduce chroma while preserving lightness and hue. `color-tokens.css` provides HEX fallbacks and OKLCH overrides; `assets/theme/palette.json` supplies the same colors to chart generation. Components bind to task or story roles rather than inline task HEX values. Surface, soft background, border, accent and text roles use separate shades; small colored text meets 4.5:1 against its intended white or soft background, and large accent headings meet 3:1 on white. Brand lettering retains its previously requested colors.

Regenerate the palette from the repository root with `python scripts/build_website_theme.py`, then regenerate the chart with `python scripts/build_website_comparison_20261211.py`. The matrix preview and contrast/browser validation are in `reports/website_color_system_20261209/`. Verified in Chrome at 1440, 390 and 320 pixels with 56 simulation-gallery and 50 real-world videos; task bindings, story links and instance descriptions remain intact.

Copy cleanup 2026-12-09: removed the teaser caption/global motion toggle and the requested explanatory footnotes. Reduced-motion preferences still suppress automatic motion. Policy walkthrough copy describes mapping observations or states to actions. Humanoid explanatory text uses “code policy (MPC-style policy)”, consistent with the paper; original source filenames and code excerpts remain unchanged.

Visual layer 2026-12-11: `fancy.css` and `fancy.js` (loaded after the existing stylesheet and scripts) restyle the page without changing its content, media or data bindings: glass sticky header with scroll progress and section highlighting, an aurora hero with call-to-action buttons, elevated cards, a dark editor-style band for the code walkthrough, chart bars that grow when scrolled into view, a gradient real-world score panel, and scroll-reveal motion. Users who prefer reduced motion see no animation. Remove the two tags from `index.html` to restore the previous look.
