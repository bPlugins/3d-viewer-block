<?php
/**
 * Loader for the embedded copy of the 3D Viewer Block.
 *
 * Host plugins (3D Viewer, 3D Viewer Premium) ship this folder and call
 * tdvb_register_embedded_block() from their own block registration code:
 *
 *     require_once BP3D_PATH . '3d-viewer-block/embed.php';
 *     tdvb_register_embedded_block( BP3D_PATH . '3d-viewer-block/' );
 *
 * The standalone 3D Viewer Block plugin owns the block whenever it is active,
 * so this loader steps aside in that case and never registers the block twice.
 *
 * @package 3d-viewer-block
 */

if ( !defined( 'ABSPATH' ) ) { exit; }

if ( !function_exists( 'tdvb_register_embedded_block' ) ) {
	/**
	 * Register the embedded block, unless something else already owns it.
	 *
	 * @param string $dir        Absolute path to the embedded folder, with trailing slash.
	 * @param string $viewer_url Optional URL of model-viewer.min.js. Registered under the shared
	 *                           handle only when the host has not registered it already.
	 * @return bool Whether this call registered the block.
	 */
	function tdvb_register_embedded_block( $dir, $viewer_url = '' ) {
		// The standalone plugin is active and owns the block.
		if ( defined( 'TDVB_DIR_URL' ) ) {
			return false;
		}

		if ( WP_Block_Type_Registry::get_instance()->is_registered( 'tdvb/td-viewer' ) ) {
			return false;
		}

		$block_json = trailingslashit( $dir ) . 'build/block.json';
		if ( !file_exists( $block_json ) ) {
			return false;
		}

		$registered = register_block_type( trailingslashit( $dir ) . 'build' );

		// The block's strings use its own text domain; load them from the embedded languages folder.
		$languages = trailingslashit( $dir ) . 'languages/';
		load_textdomain( '3d-viewer-block', $languages . '3d-viewer-block-' . determine_locale() . '.mo' );
		wp_set_script_translations( 'tdvb-td-viewer-editor-script', '3d-viewer-block', untrailingslashit( $languages ) );

		if ( $viewer_url ) {
			// wp_register_script_module() keeps the first registration of an id, so when the host
			// already registered the library this call is a no-op.
			$register = static function () use ( $viewer_url ) {
				wp_register_script_module( 'bp3d-lib-model-viewer', $viewer_url, [], '4.2.2' );
			};
			if ( did_action( 'enqueue_block_assets' ) ) {
				$register();
			} else {
				add_action( 'enqueue_block_assets', $register, 0 );
			}
		}

		return (bool) $registered;
	}
}
