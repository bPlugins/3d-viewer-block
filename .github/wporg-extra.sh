# .github/wporg-extra.sh: this plugin's own rules for bpl-wporg-ci (bash, optional).
# Sourced after the shared checks. Available helpers:
#   report <error|warning> <rule-id> <message> <perl-regex> <git-pathspecs...>   (extra_source)
#   report <error|warning> <rule-id> <message> <grep -E regex> <file-globs...>   (extra_build)
#   guard <file> <perl-regex> <message>    error when a fix's code is gone from the file (extra_source)
#   annotate <error|warning> <file> <line> <message>
# Variables: SLUG, MAIN_FILE, TEXT_DOMAIN, OWN_PHP, JS_SRC; in extra_build also DIR (the build).

# Checks on the git checkout.
extra_source() {
	# Regression guards: one line per fixed bug, so it never comes back.
	guard includes/UploadMimes.php 'self::isMarkup\(\s*\$file\s*\)' ".bin/.glb/.gltf uploads lost the HTML/SVG/script content check (1.2.4)"
	guard includes/UploadMimes.php "'ext'\s*=>\s*false" "upload refusals must be explicit; returning \$data lets core accept the file (1.2.4)"
	guard plugin.php "define\(\s*'TDVB_VERSION',\s*'[0-9.]+'\s*\)" "TDVB_VERSION must be the plain release version, never time() (1.2.4)"
	guard src/render.php 'esc_url\(' "render.php lost esc_url on the model source (1.2.3)"
	guard plugin.php 'is_registered\(\s*self::BLOCK_NAME\s*\)' "tdvb/td-viewer must be registered at most once (host plugins embed it)"
	report error no-bpl-tools "src/ imports ../bpl-tools; the block builds from local copies of the controls" \
		"from\s+['\"](\.\./)+bpl-tools" 'src/*.js'
}

# Checks on the built plugin.
extra_build() {
	# The bundled model-viewer must load its decoders from public/js/libs/, never a CDN.
	report error cdn-decoder "model-viewer falls back to a CDN for its decoders; ship the patched build from 3D Viewer" \
		'gstatic\.com|cdn\.jsdelivr\.net|unpkg\.com' 'public/js/*.js'
	# Upsell leftovers removed in 1.2.4: the hosts may not ship them on wp.org.
	report error upsell-leftover "premium notice or Global Colors code is back in the editor bundle" \
		'premium|upgradeUrl|global-colors' 'build/*.js' 'build/*.css'
}
