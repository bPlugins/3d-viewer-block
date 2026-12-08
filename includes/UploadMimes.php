<?php
namespace TDVB;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( __NAMESPACE__ . '\TDVBUploadMimes' ) ) {
	class TDVBUploadMimes {
		public function __construct() {
			add_filter( 'upload_mimes', [ $this, 'uploadMimes' ] );
			add_filter( 'wp_check_filetype_and_ext', [ $this, 'wpCheckFiletypeAndExt' ], 10, 5 );
		}

		/**
		 * Allow the glTF file types in uploads.
		 *
		 * @param array $mimes Allowed mime types, keyed by extension.
		 * @return array
		 */
		public function uploadMimes( $mimes ) {
			// New allowed mime types.
			$mimes['glb'] = 'model/gltf-binary';
			$mimes['gltf'] = 'model/gltf-binary';
			$mimes['bin'] = 'application/octet-stream';
			return $mimes;
		}

		/**
		 * Accept real glTF files and refuse markup or scripts named as one.
		 *
		 * @param array        $data      Core's result: ext, type, proper_filename.
		 * @param string       $file      Full path to the uploaded file.
		 * @param string       $filename  The file's name.
		 * @param array|null   $mimes     The caller's allowed mime types, or null for the site's.
		 * @param string|false $real_mime The type fileinfo detected, when known.
		 * @return array
		 */
		public function wpCheckFiletypeAndExt( $data, $file, $filename, $mimes, $real_mime = null ) {
			$ext = strtolower( pathinfo( $filename, PATHINFO_EXTENSION ) );

			if ( ! in_array( $ext, [ 'glb', 'gltf', 'bin' ], true ) ) {
				return $data;
			}

			// A caller with its own narrower allow-list (another plugin's uploader) keeps core's decision.
			if ( ! self::extensionAllowed( $ext, is_array( $mimes ) ? $mimes : get_allowed_mime_types() ) ) {
				return $data;
			}

			// A refusal has to be spelled out: core accepts these extensions because uploadMimes() registered
			// them, so returning $data could let the file through. Same checks as the 3D Viewer plugin.
			$reject = [
				'ext' => false,
				'type' => false,
				'proper_filename' => false,
			];

			// Double extensions such as script.php.glb.
			$parts = explode( '.', strtolower( (string) $filename ) );
			array_pop( $parts );
			if ( array_intersect( $parts, self::DANGEROUS_EXTENSIONS ) ) {
				return $reject;
			}

			// Markup or script renamed to a model extension.
			if ( $real_mime && preg_match( '/php|html|xml|svg|javascript|ecmascript/i', (string) $real_mime ) ) {
				return $reject;
			}
			if ( self::isMarkup( $file ) ) {
				return $reject;
			}

			// Content checks for the model formats; .bin buffers are raw binary with no signature.
			$is_valid = false;
			if ( ! empty( $file ) && is_readable( $file ) ) {
				if ( 'glb' === $ext ) {
					// GLB files start with the magic bytes "glTF".
					$is_valid = 'glTF' === file_get_contents( $file, false, null, 0, 4 );
				} elseif ( 'gltf' === $ext ) {
					// glTF files are JSON.
					$content  = file_get_contents( $file, false, null, 0, 100 );
					$is_valid = false !== $content && 0 === strpos( ltrim( $content ), '{' );
				} else {
					$is_valid = true;
				}
			}

			if ( ! $is_valid ) {
				return $data;
			}

			$type            = 'bin' === $ext ? 'application/octet-stream' : 'model/gltf-binary';
			$proper_filename = '';
			return compact( 'ext', 'type', 'proper_filename' );
		}

		const DANGEROUS_EXTENSIONS = [ 'php', 'php3', 'php4', 'php5', 'php7', 'php8', 'phtml', 'phar', 'cgi', 'pl', 'py', 'asp', 'aspx', 'jsp', 'exe', 'bat', 'cmd', 'sh', 'js', 'html', 'htm' ];

		/** Tags no glTF file or buffer contains, with or without a namespace prefix. */
		const MARKUP_TAGS = '/<\s*(!doctype\s+html|(?:[\w.-]+:)?(html|body|script|iframe|svg|object|embed|img|div|style|a\s+href))\b/i';

		/** The openings a browser reads as HTML when the server sends no content type. */
		const SNIFFED_AS_HTML = '/^<(?:!--|(?:!doctype\s+html|html|head|script|iframe|h1|div|font|table|a|style|title|b|body|br|p)[\s>])/i';

		/**
		 * Whether $ext is in a core-style mime map whose keys may be `jpg|jpeg|jpe`.
		 *
		 * @param string $ext   File extension, lower case.
		 * @param array  $mimes Mime types keyed by extension pattern.
		 * @return bool
		 */
		private static function extensionAllowed( $ext, array $mimes ) {
			foreach ( array_keys( $mimes ) as $exts ) {
				if ( in_array( $ext, explode( '|', strtolower( (string) $exts ) ), true ) ) {
					return true;
				}
			}
			return false;
		}

		/**
		 * Whether the start of the file holds HTML, SVG or script that a browser could render. Reads 4 KB,
		 * as browsers skip that much leading whitespace when they sniff a file served without a type.
		 *
		 * @param string $file Full path to the uploaded file.
		 * @return bool
		 */
		private static function isMarkup( $file ) {
			$head = ( $file && is_readable( $file ) ) ? (string) file_get_contents( $file, false, null, 0, 4096 ) : '';
			if ( preg_match( '/^(\xFF\xFE|\xFE\xFF|<\x00|\x00<)/', $head ) ) {
				$head = str_replace( "\0", '', $head );
			}
			if ( preg_match( self::MARKUP_TAGS, substr( $head, 0, 1024 ) ) ) {
				return true;
			}
			$text = ltrim( (string) preg_replace( '/^(\xEF\xBB\xBF|\xFF\xFE|\xFE\xFF)/', '', $head ), " \t\n\r\0\x0B\x0C" );
			return '' !== $text && (bool) preg_match( self::SNIFFED_AS_HTML, $text );
		}
	}
	new TDVBUploadMimes();
}
