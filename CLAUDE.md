# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A bPlugins WordPress plugin that registers one dynamic Gutenberg block, `tdvb/td-viewer`, which renders a `.glb`/`.gltf` model with Google's `<model-viewer>` web component. Built with `@wordpress/scripts`. Distributed only through WordPress.org (the standalone plugin is not on Freemius).

## Commands

```bash
npm install                 # node_modules and build/ are not committed; run npm run build after checkout
npm start                   # wp-scripts start --webpack-copy-php (watch mode)
npm run build               # production build into build/, then npm run zip
npm run lint                # eslint src   (also runs inside webpack via ESLintPlugin, so lint errors surface during build)
npm run lint:css            # wp-scripts lint-style
npm run format              # wp-scripts format
npm run i18n                # regenerate languages/3d-viewer-block.pot from build/ — needs WP-CLI (`wp`) on PATH
npm run zip                 # delete 3d-viewer-block.zip, then zip only the shippable files (build includes languages public index.php plugin.php readme.txt) inside a 3d-viewer-block/ root folder, so a wp-admin upload installs to plugins/3d-viewer-block/
npm run bundle              # gulp clean + lint + build + i18n + zip (full release bundle)
npm run fs-deploy           # upload the zip to Freemius; reads DEVELOPER_ID, PRODUCT_ID, PUBLIC_KEY, SECRET_KEY from .env
npm run embed               # build, then assemble embed/3d-viewer-block/ (the folder host plugins ship)
npm run embed:free          # copy embed/3d-viewer-block/ over ../3d-viewer/3d-viewer-block  (overwrites host files, run only on request)
npm run embed:pro           # same, into ../3d-viewer-premium/3d-viewer-block
```

There are no automated tests. The wp.org compliance checks (bpl-wporg-ci) live in `.github/wporg-ci/` (copied from `../bpl-wporg-ci`, never edit them here), configured by `.github/wporg-ci.conf`, `.github/wporg-extra.sh` (regression guards) and `.github/wporg-hosts.txt` (hosts that are only links). Run them locally with `.github/wporg-ci/bin/ci-local.sh --only source,build,rules,plugin-check .` (add `WP_PATH=<site>` for Plugin Check).

`gulp clean` (run by `npm run bundle`) deletes `build/*`, `languages/*` and every `*.zip` in the plugin root. Treat `bundle` and `clean` as destructive and confirm before running them.

## Shared controls are local copies

The block builds on its own: nothing is imported from the sibling `bpl-tools` folder (ESLint's `no-restricted-imports` rule fails the build if an import returns). The controls it uses are local copies in `src/Components/Backend/Controls/` (`Label`, `HelpPanel`, `MediaControl` with `InlineDetailMediaUpload` and `MediaEditControl`, `Device`, `Notice`, `ColorControl`), the unit list is `sizeUnits` in `src/utils/options.js`, and `tabController` and `useIframeAssetSync` are in `src/utils/editor.js`. They keep bpl-tools' `bPl*` class names, which `src/editor.scss` restyles.

Extend the local copies; never import bpl-tools' own. Its `Notice` and `ColorControl` bundle the premium notice type and the Global Colors palette with its `upgradeUrl`, which the hosts may not ship on wp.org. After a build, `build/index.js` and `build/index.css` must not contain `premium`, `upgradeUrl` or `global-colors`.

Accessibility work targets the front end only (the viewer markup from `render.php`, mirrored in the editor preview by `TDViewer.js`/`Controls.js`). The sidebar otherwise uses the local controls as they are.

## Architecture

**PHP side**
- `plugin.php` defines `TDVB_VERSION` (always the release version: wp.org refuses `time()` as an asset version), `TDVB_DIR_URL` and `TDVB_DIR_PATH`, then registers the block from `build/` on `init`, skipping registration if `tdvb/td-viewer` already exists (a host plugin's embedded copy registers at priority 1, before us).
- The vendored viewer library `public/js/model-viewer.min.js` (model-viewer 4.4.0, byte-identical to the 3D Viewer plugin's `public/js/model-viewer.latest.min.js`, patched to load the Draco and KTX2 decoders from `public/js/libs/draco/` and `public/js/libs/basis/` next to it instead of Google's CDN; licence texts in `public/licenses/`, listed under Third-Party Libraries in readme.txt). When updating it, copy the host's file and `libs/draco`, `libs/basis` together, and grep the result for `gstatic`, `jsdelivr` and `unpkg`. It is registered as a WordPress Script Module with handle `bp3d-lib-model-viewer` on `enqueue_block_assets`. The handle is deliberately shared with the 3D Viewer and 3D Viewer Premium plugins, and when one of them is present (`BP3D_DIR` defined, library file exists) the handle is registered with the host's URL and `BP3D_VERSION` instead of ours. The hosts also print the library through a classic script tag in the editor, and browsers dedupe modules only by exact URL, so mirroring the host's URL is what guarantees a single copy. `block.json` lists that handle in `viewScriptModule` (a handle, not a `file:` path), so WordPress loads it on the front end only when the block is present. In the admin, `enqueueBlockAssets` also enqueues a classic script under the same handle and `moduleScriptTag` adds `type="module"`, because WordPress 6.5 does not print script modules in the admin and the editor canvas iframe only receives classic scripts enqueued on `enqueue_block_assets`.
- `includes/UploadMimes.php` (namespace `TDVB`) adds `glb`, `gltf`, `bin` to allowed upload mimes and validates them in `wp_check_filetype_and_ext` with the same guards as 3D Viewer's `ExtendMimeType`: the caller's own allow-list wins, script double extensions (`x.php.glb`) and HTML/SVG/script content are refused explicitly (returning `$data` would let core's accept through), then `glTF` magic bytes for `.glb` and a leading `{` for `.gltf`. Keep it at least as strict as the host's, since with both active whichever filter runs last decides. The media picker in the editor filters on `model/gltf-binary`.

**Rendering**
- The block is fully dynamic: `save` returns `null`, and `src/render.php` (copied to `build/` by `--webpack-copy-php`) outputs the wrapper plus a `<model-viewer>` element with escaped attributes. No React runs on the front end as of 1.1.0.
- `render.php` outputs `div.tdvb3DViewerBlock` (CSS custom properties for sizes/colors, state classes) containing `<model-viewer>`, optional control buttons and the hidden load-failure message. `src/utils/viewer.js` holds the JS side of the same rules (`viewerVars`, `viewerClasses`, `controlsClasses`, `modelViewerAttributes`) plus `bindViewer`, which attaches button actions, progress percentage and failure handling. `render.php` mirrors those three maps in PHP; the two must stay identical. A width or height that parses to `0` falls back to `100%` / `350px`.
- `src/view.js` is the front-end entry (`viewScript` in block.json, built to `build/view.js` with no dependencies). It only calls `bindViewer` once `model-viewer` is defined. Keep it free of React and `@wordpress/*` imports.
- `src/controls.json` is the single source for the control buttons' icons. Webpack copies it to `build/controls.json`; `Components/Common/Controls.js` renders it in the editor and `render.php` reads it at render time. Button labels are translated separately on each side.
- WordPress inlines the block stylesheet (`<style id="tdvb-td-viewer-style-inline-css">`) because it is under the 20 KB inline limit; don't look for a `<link>` when checking that it loaded.

**Editor**
- `src/index.js` → `Components/Backend/Edit.js`. Because `<model-viewer>` does not reliably pick up attribute changes through React, `Edit.js` clears the `.tdvbViewerSlot` container inside `Components/Common/TDViewer.js` and imperatively recreates the element in a `useEffect` whenever a viewer attribute changes, then calls `bindViewer` so the buttons work in the editor too. When adding a viewer option: add the attribute to block.json, to `modelViewerAttributes`/`viewerVars` in `viewer.js`, to the matching map in `render.php`, and to the effect's dependency list in `Edit.js`.
- `Components/Backend/Settings/Settings.js` holds `InspectorControls` as a two-tab panel (`Settings`: 3D Model, Interaction, Controls, Loading; `Style`: Size, Appearance) and `BlockControls` (media edit button, left/center/right alignment). Per-device sizes use the local `Device` switcher; desktop keeps the original `width`/`height` attributes, tablet and mobile use `widthTablet` etc. and inherit when empty.
- `Components/Backend/Placeholder.js` is the empty state (link field + upload button) shown until a model is set.
- Editor-only styles live in `src/editor.scss` (built to `build/index.css`). Front-end styles live in `src/style.scss`, imported from `index.js` and extracted by wp-scripts into `build/style-index.css`, which `block.json` references as `style`.

**Embedded distribution**
- The free and premium 3D Viewer plugins ship this block inside their own `3d-viewer-block/` folder. `npm run embed` assembles that folder in `embed/` (gitignored) from `build/`, `languages/` and `embed-src/embed.php`. Today both hosts call `register_block_type()` on their `3d-viewer-block/build` directly (`inc/Addons/Blocks.php`); `tdvb_register_embedded_block()` in `embed.php` is the documented alternative and it steps aside when `TDVB_DIR_URL` is defined (standalone plugin active) or the block is already registered. See `PLAN.md` for the design.

## Conventions

- Prefixes: PHP class `TDVB3DPlugin`, namespace `TDVB`, constants `BP3D_*`/`TDVB_*`, JS/CSS custom property prefix `tdvb`, CSS class `tdvb3DViewerBlock`, block wrapper class `.wp-block-tdvb-td-viewer`.
- Text domain is `3d-viewer-block` (changed from `3d-viewer` in 1.2.0 to match the slug). `languages/` holds only the `.pot`: wordpress.org language packs cover the standalone plugin, and `embed.php` loads `languages/` for embedded copies; the hosts' own `3d-viewer` domain does not cover this block's strings.
- Version must be bumped in five places: the `Version:` header and the `TDVB_VERSION` define in `plugin.php`, `version` in `src/block.json` (cache-busts `file:` styles), `Stable tag` plus changelog in `readme.txt`, and `version` in `package.json` (written into the embed folder's `VERSION` file). User-facing docs per release live in `.docs/<version>.md`.
- `webpack.config.js` extends the wp-scripts config, strips the RTL CSS plugin, adds `ESLintPlugin`, and narrows wp-scripts' style split so only this plugin's `src/style.scss` lands in `style-index.css`. Without that, every other `style.scss` an editor file imports would ship to the front end; with `optimization: {}` (the pre-1.2.0 setup) no front-end CSS was emitted at all.
- Brand is **bPlugins** (author, support links, HelpPanel docs link). Do not mix with MicroPlugins.

## Rules for every change

These are hard requirements. Treat a change that breaks any of them as not done.

### Upgrades from older versions must work
- Blocks saved by any earlier release (1.0.0 onward) must render and edit identically after the update. The block is dynamic, so there is no `save` markup to migrate, but attributes stored in `post_content` are still read by `render.php` and `Edit.js`.
- Never rename, retype, or remove an existing attribute in `block.json`. Add a new attribute instead and keep the old one readable. If a new attribute replaces an old one, read the old value as a fallback in both `render.php` and the editor.
- Every attribute read in `render.php` must use `??` with the same default as `block.json`, because posts saved before the attribute existed carry no value for it.
- New defaults apply retroactively to every published block on the site. Choose defaults that leave existing pages visually unchanged (features off, current sizes and behaviour kept).
- The model file reference (`model.id`, `model.url`, `modelLink`) is the user's data. No change may make a previously selected model disappear from the editor or the front end.
- Bump `TDVB_VERSION` / the `Version:` header and the block.json `version` together, so browsers drop cached assets from the previous release.

### No JS or PHP errors
- With `WP_DEBUG` and `SCRIPT_DEBUG` on, loading the editor, inserting the block, saving, and viewing the front end must produce zero PHP notices and zero browser console errors.
- `render.php` must never fatal on missing or malformed attributes. Escape every output: `esc_url` for the model source, `esc_attr` for everything else.
- `eslint src` must pass before a change is committed or released. The build runs ESLint, so a lint error is a build error.
- Never rely on a global or function from the host plugins (`3d-viewer`, `3d-viewer-premium`) or `bpl-tools` on the front end. Front-end code stays plain JavaScript and self-contained.
- Do not call model-viewer methods before the element's `load` event, and keep the imperative element recreation in `Edit.js` (React cannot drive this web component reliably).

### No data loss
- Never delete, truncate, or rewrite post content, options, media, or files as part of an update. This plugin has no activation, deactivation, or uninstall routine, and must not gain one that removes user data without explicit approval.
- The upload mime hooks only add types. Removing `glb`, `gltf`, or `bin` would break existing media library entries and is not allowed.
- `gulp clean` and the `embed:free` / `embed:pro` scripts delete or overwrite files. Run them only when the user asks for that specific run.

### Stay compatible with the host plugins
- This block ships standalone and embedded inside the free and premium 3D Viewer plugins (see `PLAN.md`). Any change to the block name, script handles, constants, text domain, or the `build/` layout must keep both modes working.
- The viewer script handle is shared with the hosts, and with a host present the handle must point at the host's library URL and version (see `enqueueBlockAssets`). Never register a second copy of model-viewer under another handle or URL, and never enqueue it unconditionally on the front end.
- `tdvb/td-viewer` must be registered at most once per request. Keep the registry check before `register_block_type`.
- Keep the `tdvb` / `TDVB_` prefixes. Do not introduce `bp3d_`-prefixed functions or constants, as they collide with the hosts.

### No unused or duplicate code in production
- Everything in the release zip (`build`, `includes`, `languages`, `public`, `index.php`, `plugin.php`, `readme.txt`) must be loaded or referenced at runtime. A file that nothing requires, enqueues, or references from `block.json` does not ship.
- Every file under `src/` must be reachable from an entry point (`index.js` or a `file:` reference in `block.json`).
- No exports, functions, attributes, constants, or options that nothing reads.
- One implementation per behaviour. Logic that both the editor and the front end need (attribute-to-element mapping, the width/height fallback rule, `toggleAttr`) lives in one shared module, not copied into `Edit.js`, `view.js`, and `render.php` separately. PHP and JS may each hold a copy of a rule only when it must run on both sides, and then the two must match exactly.
- `build/` must contain only what `block.json` and `plugin.php` reference. Stale artifacts from previous builds are removed before release.
- A library ships once. Never bundle a second copy of model-viewer, React, or any `@wordpress/*` package into the front-end output; use the shared script handle or WordPress's provided dependencies.
- Remove commented-out code, console logging, and debug flags before a change is committed.

### Before calling a change finished
- Test on the minimum supported WordPress (6.5) and the current release, with the standalone plugin alone and with the free plugin active alongside it.
- Open a post that contains a block saved by the previous release and confirm it renders unchanged without being re-saved.
- Run `npm run build` and confirm `build/` contains every file `block.json` references.
