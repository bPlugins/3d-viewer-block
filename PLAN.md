# Plan: shared viewer library and an embeddable build

Status: implemented in this repo on 2026-10-14 (work items 1 to 6). Item 7, the host-plugin change, is still open.

Implementation notes that differ from the proposal below:
- The front-end stylesheet is `build/style-index.css`, produced by importing `src/style.scss` from `index.js`. `webpack.config.js` narrows wp-scripts' style split to that one file so `bpl-tools` editor styles stay out of the front end.
- `embed.php` lives in `embed-src/` and `bin/embed.mjs` assembles `embed/3d-viewer-block/`, which also carries a `VERSION` file.
- The shared handle alone was not enough in the editor: the hosts also print the library through a classic `<script type="module">` tag there, which bypasses the script-module registry. So when a host is present (`BP3D_DIR`, `BP3D_PATH`, `BP3D_VERSION` defined and its library file exists) `plugin.php` registers the shared handle with the host's URL and the host's version string. Browsers evaluate a module once per exact URL, so the page carries one copy whichever plugin registers first.

Goal: update this block to the same `<model-viewer>` build the free plugin ships, make sure nothing conflicts when this plugin runs next to **3D Viewer** (free) or **3D Viewer Premium**, and produce one folder that both host plugins can drop in without editing anything.

## 1. Current state

| | Standalone (this repo) | Free plugin | Premium plugin |
|---|---|---|---|
| Block registered from | `build/` via `plugin.php` | `3d-viewer/3d-viewer-block/build` via `inc/Addons/Blocks.php` | `3d-viewer-premium/3d-viewer-block/build` via `inc/Addons/Blocks.php` |
| Viewer script handle | `bp3d-model-viewer` | `bp3d-lib-model-viewer` | `bp3d-lib-model-viewer` |
| Viewer library | `public/js/model-viewer.min.js`, model-viewer 1.x (three r133, 2021) | `public/js/model-viewer.latest.min.js`, model-viewer 4.2.2 | same 4.2.2 build, differs only by a sourcemap comment |
| Version constant | `BP3D_VERSION` (guarded by `!defined`) | `BP3D_VERSION` | `BP3D_VERSION` |
| Bundled copy of this block | n/a | `build/` only, block.json hand-edited to `bp3d-lib-model-viewer`, built July 2026 (stale) | `build/` + `languages/`, same hand edit |

### What breaks when the standalone plugin is active alongside a host plugin

1. **Duplicate block registration.** Both call `register_block_type()` for `tdvb/td-viewer`. WordPress raises a "block type already registered" notice. The host's stale copy wins because its `init` callback runs at priority 1, ours at 10.
2. **Two viewer libraries on the page.** Our handle and the host's handle point at different URLs, so the browser evaluates two copies of model-viewer. Neither build guards `customElements.define`, so the second copy throws "already defined". This happens in the editor as well, because our editor enqueue is unconditional.
3. **Version constant clash.** The host defines `BP3D_VERSION` first (alphabetical load order), so our asset URLs are versioned with the host's number and never cache-bust on our releases.
4. **Duplicate upload mime filters.** Both add `glb`/`gltf`/`bin` with identical mime types. Harmless today, but it runs our content check twice.

### Why the hand edit exists

The host plugins register the viewer under `bp3d-lib-model-viewer`. Our block.json names `bp3d-model-viewer`, so each host rewrites block.json after copying. That edit is the reason the bundled copies drift from this repo.

## 2. Design

### 2.1 One handle everywhere

Rename our viewer handle to **`bp3d-lib-model-viewer`**, the handle the hosts already use. This is the whole conflict fix for scripts:

- `wp_register_script_module()` keeps the first registration of an id and silently ignores later ones. A host loads before us alphabetically, so when both are active only the host's URL is registered and the browser evaluates one copy.
- Standalone, our registration is the only one and points at our own copy.
- block.json needs no hand edit anymore, so hosts can copy the build verbatim.

No runtime guard in JavaScript, no patching of the minified library.

### 2.2 Register the block only once

`plugin.php` checks `WP_Block_Type_Registry::get_instance()->is_registered('tdvb/td-viewer')` before registering. The same check goes into the embed loader (2.4), so whichever side runs second is a no-op and no notice is raised.

Precedence when both are active: the standalone plugin should win, because it is the one users update independently. Hosts achieve that by skipping their bundled copy when `TDVB_DIR_URL` is defined. That constant is set at plugin load, before any `init` callback, so a host can test it even though its `init` runs first.

### 2.3 Own constants

- `BP3D_VERSION` becomes `TDVB_VERSION`. Keep the `WP_DEBUG ? time() : '1.2.0'` behaviour.
- Keep `TDVB_DIR_URL`; add `TDVB_DIR_PATH` for the embed loader.
- Wrap the upload mime class in a `class_exists` check that uses the namespaced name (the current check tests the global name and never matches).

### 2.4 Shippable folder: `embed/3d-viewer-block/`

A build step assembles a self-contained folder that a host plugin copies as-is:

```
embed/3d-viewer-block/
  index.php        silence file
  embed.php        loader the host requires (see below)
  build/           verbatim copy of build/ after npm run build
  languages/       verbatim copy of languages/
```

The viewer library is **not** included. Hosts already ship model-viewer 4.2.2 under `bp3d-lib-model-viewer`, and duplicating a 1 MB file in every host zip buys nothing.

`embed.php` exposes one function and a host calls it from its own block registration code:

```php
// in the host plugin's Blocks::init()
require_once BP3D_PATH . '3d-viewer-block/embed.php';
tdvb_register_embedded_block( BP3D_PATH . '3d-viewer-block/' );
```

What the function does:

1. Return early if `TDVB_DIR_URL` is defined (standalone plugin active, it owns the block).
2. Return early if `tdvb/td-viewer` is already registered.
3. `register_block_type( $dir . 'build' )`.
4. Optionally register `bp3d-lib-model-viewer` from a `$viewer_url` argument when the host has not registered it yet. Hosts do register it, so this is a safety net for any future host.

It does **not** add mime filters. Hosts handle upload types themselves, with a broader list.

### 2.5 Keeping the copies in sync

package.json scripts:

| Script | Does |
|---|---|
| `npm run embed` | `build` + `i18n`, then assemble `embed/3d-viewer-block/` from scratch |
| `npm run embed:free` | copy `embed/3d-viewer-block/` over `../3d-viewer/3d-viewer-block/` |
| `npm run embed:pro` | copy `embed/3d-viewer-block/` over `../3d-viewer-premium/3d-viewer-block/` |

`embed/` is generated output and goes in `.gitignore`. The two copy scripts overwrite files inside other plugins, so they are only ever run on an explicit request, never as part of `bundle`.

Host-side change (one line each, in the host repos): replace the bare `register_block_type(BP3D_PATH . '3d-viewer-block/build')` with the two lines from 2.4.

### 2.6 Library update

Copy `3d-viewer/public/js/model-viewer.latest.min.js` over `public/js/model-viewer.min.js` byte for byte (keep our filename, so `plugin.php` paths do not change). Every attribute this block emits today (`src`, `alt`, `camera-controls`, `disable-zoom`, `loading`, `auto-rotate`, `--poster-color`) is still supported in 4.2.2, so no editor or render changes are needed for the swap.

Known caveat carried over from the hosts: model-viewer fetches its Draco decoder from Google's CDN at runtime. Leave as is for parity; revisit if a WordPress.org review objects.

### 2.7 Small fixes on the same path

- block.json still declares `"style": "file:./view.css"` but the build never emits it. Add a `view` style entry so `src/style.scss` is compiled, or drop the declaration. Recommended: compile it, the poster and `display` rules are needed on the front end.
- Add `"version"` to block.json and bump it per release so `file:` styles cache-bust. (The free plugin had to add a `block_type_metadata` filter for exactly this.)
- `languages/` files are named `3d-viewer-block-*` but the text domain is `3d-viewer`, so standalone translations never load. Not a conflict issue, but worth fixing in the same release since hosts also load the `3d-viewer` domain.

## 3. Work items in order

1. Replace `public/js/model-viewer.min.js` with the 4.2.2 build.
2. `plugin.php`: rename constants, switch handle to `bp3d-lib-model-viewer`, add registry check, fix the mime class guard.
3. `src/block.json`: `viewScriptModule` to `bp3d-lib-model-viewer`, add `version`, sort out `view.css`.
4. Add `embed/` assembly script and `embed.php` source (kept under `src/embed/` or `embed-src/` so the generated folder can be deleted freely).
5. package.json scripts from 2.5, `.gitignore` entry for `embed/`.
6. Version bump to 1.2.0 in `plugin.php` (header and constant) and `readme.txt` (stable tag, changelog). Add `.docs/1.2.0.md`.
7. Host plugins: swap their registration line for the embed loader and copy the new folder in. Separate task, separate repos.

## 4. Test matrix

| Scenario | Expect |
|---|---|
| Standalone only | Block works in editor and front end. Exactly one `<script type="module">` for model-viewer. |
| Free only, embedded copy | Block registered by the free plugin through `embed.php`. Same checks. |
| Premium only, embedded copy | Same as free. |
| Standalone + free | No "already registered" notice. No "already defined" console error. Standalone copy wins (`TDVB_DIR_URL` defined). One viewer script, served from the free plugin's URL. |
| Standalone + premium | Same as above. |
| Old host without the loader change (bare `register_block_type`) | Standalone's registry check makes it a no-op, no notice. Host copy wins. Still one viewer script thanks to the shared handle. |
| Existing published blocks | Render identically before and after the library swap, on WordPress 6.5 and current. |
| Debug mode | `WP_DEBUG` on: no PHP notices from this plugin on editor load or front-end render. |

## 5. Out of scope here

Feature parity work with the free plugin's block (poster, environment, skybox, AR, control buttons) is a separate plan and builds on top of this one. This document only covers the library update and conflict-free shipping.
