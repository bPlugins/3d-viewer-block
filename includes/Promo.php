<?php

namespace TDVB;

if ( ! defined( 'ABSPATH' ) ) { exit; }

if ( ! class_exists( __NAMESPACE__ . '\Promo' ) ) {

    /**
     * Black Friday 2026 notice for the 3D Viewer Premium upgrade, shown on the WP Dashboard and as a
     * link on the Plugins screen until EXPIRATION_DATE. Remove this class in the first release after it.
     */
    class Promo {
        /**
         * Per-user dismissal flag. Deliberately the same key the 3D Viewer plugin's own promo uses, so
         * dismissing either banner hides both.
         */
        const DISMISSED_KEY   = 'bp3d_promo_banner_dismissed_permanent_2026';
        const EXPIRATION_DATE = '2026-12-05 23:59:59';
        const AJAX_ACTION     = 'tdvb_dismiss_promo_banner';
        const HANDLE          = 'tdvb-promo-banner';

        /** Target landing URL */
        const COUPON_URL      = 'https://bplugins.com/products/3d-viewer/pricing/?utm_source=3d-viewer-block&utm_medium=dashboard&utm_campaign=bfcm2026';

        /**
         * @param string $plugin_basename This plugin's basename, e.g. "3d-viewer-block/plugin.php".
         */
        public function __construct( string $plugin_basename ) {
            add_action( 'admin_notices',                 [ $this, 'render' ] );
            add_action( 'admin_enqueue_scripts',         [ $this, 'enqueue_assets' ] );
            add_action( 'wp_ajax_' . self::AJAX_ACTION, [ $this, 'ajax_dismiss' ] );
            add_filter( 'plugin_action_links_' . $plugin_basename, [ $this, 'action_links' ] );
        }

        /* ------------------------------------------------------------------ */
        /*  Screen, Expiration, Dismissal & Pro Helpers                       */
        /* ------------------------------------------------------------------ */

        /**
         * The banner only appears on the main WP Dashboard: this plugin has no admin screens of its own.
         */
        private function is_plugin_screen(): bool {
            $screen = get_current_screen();

            return $screen && 'dashboard' === $screen->id;
        }

        /**
         * True when this promo must stay hidden because of the 3D Viewer plugins:
         * - Their own Black Friday promo (BP3D\Promo) is loaded, so it runs the campaign and showing
         *   ours as well would double it.
         * - 3D Viewer Premium, or a Pro licence on 3D Viewer, is in use: no upgrade to sell.
         * Both belong to those plugins and only exist while one of them is active.
         */
        private function host_handles_promo(): bool {
            return class_exists( 'BP3D\Promo' ) || ( function_exists( 'bp3d_fs' ) && bp3d_fs()->can_use_premium_code() );
        }

        /**
         * Check if current date is past December 5, 2026
         */
        private function is_expired(): bool {
            $expiry_timestamp = strtotime( self::EXPIRATION_DATE );
            $current_time     = time();
            return ( $current_time > $expiry_timestamp );
        }

        /**
         * Check if current user has permanently dismissed the banner
         */
        private function is_dismissed(): bool {
            return (bool) get_user_meta( get_current_user_id(), self::DISMISSED_KEY, true );
        }

        /**
         * Determine if the banner should be omitted
         */
        private function should_skip(): bool {
            // 1. Admins only; other roles can't buy the upgrade.
            if ( ! current_user_can( 'manage_options' ) ) {
                return true;
            }

            // 2. Only on the WP Dashboard
            if ( ! $this->is_plugin_screen() ) {
                return true;
            }

            // 3. Automatically remove after Dec 5, 2026
            if ( $this->is_expired() ) {
                return true;
            }

            // 4. Never display again once dismissed by the user
            if ( $this->is_dismissed() ) {
                return true;
            }

            // 5. Hide when a 3D Viewer plugin runs its own promo, and for Pro / Premium users
            return $this->host_handles_promo();
        }

        /* ------------------------------------------------------------------ */
        /*  Plugin Action Links (Plugins Page)                                */
        /* ------------------------------------------------------------------ */

        /**
         * Add a promo action link on the Plugins list table.
         *
         * @param  array $links Existing action links.
         * @return array
         */
        public function action_links( array $links ): array {
            // Only show during the promo window, to admins, and when no 3D Viewer plugin covers it.
            if ( ! current_user_can( 'manage_options' ) || $this->is_expired() || $this->host_handles_promo() ) {
                return $links;
            }

            $links['tdvb_bfcm'] = sprintf(
                '<a href="%s" target="_blank" rel="noopener noreferrer" style="color:#d63638;font-weight:700;">%s</a>',
                esc_url( self::COUPON_URL ),
                esc_html__( 'Upgrade to Pro & Save 45% This Black Friday!', '3d-viewer-block' )
            );

            return $links;
        }

        /* ------------------------------------------------------------------ */
        /*  Assets: inline CSS + dismiss script                               */
        /* ------------------------------------------------------------------ */

        public function enqueue_assets(): void {
            if ( $this->should_skip() ) { return; }

            wp_register_style( self::HANDLE, false, [], TDVB_VERSION );
            wp_enqueue_style( self::HANDLE );
            wp_add_inline_style( self::HANDLE, $this->styles() );

            wp_register_script( self::HANDLE, false, [], TDVB_VERSION, true );
            wp_enqueue_script( self::HANDLE );
            wp_add_inline_script( self::HANDLE, $this->script() );
        }

        private function styles(): string {
            return <<<'CSS'
            #tdvb-promo-banner,
            #tdvb-promo-banner *,
            #tdvb-promo-banner *::before,
            #tdvb-promo-banner *::after {
                box-sizing: border-box;
            }

            #tdvb-promo-banner {
                --tdvb-primary:       #1863dc;
                --tdvb-primary-hover: #1251b8;

                background: #ffffff !important;
                border: 1px solid #dcdcde !important;
                border-radius: 6px !important;
                box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04) !important;
                display: flex !important;
                align-items: stretch !important;
                width: 100% !important;
                max-width: 100% !important;
                margin: 15px 0 !important;
                padding: 0 !important;
                position: relative !important;
                overflow: hidden !important;
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen-Sans, Ubuntu, Cantarell, "Helvetica Neue", sans-serif;
                animation: tdvbBannerSlide .3s ease both;
            }
            @keyframes tdvbBannerSlide {
                from { opacity: 0; transform: translateY(-4px); }
                to   { opacity: 1; transform: translateY(0); }
            }

            /* Left Brand Block */
            #tdvb-promo-banner .tdvb-brand-block {
                width: 110px;
                min-width: 110px;
                background: linear-gradient(160deg, #F5F8FF 0%, #E8F0FE 100%);
                color: #0F1B3D;
                display: flex !important;
                flex-direction: column !important;
                align-items: center !important;
                justify-content: center !important;
                padding: 14px 10px !important;
                gap: 8px !important;
                flex-shrink: 0 !important;
            }

            #tdvb-promo-banner .tdvb-logo-icon-wrap {
                width: 48px;
                height: 48px;
                display: flex !important;
                align-items: center !important;
                justify-content: center !important;
                border-radius: 8px;
            }

            #tdvb-promo-banner .tdvb-logo-icon-wrap img {
                width: 44px;
                height: 44px;
                object-fit: contain;
                display: block;
                filter: drop-shadow(0 8px 20px rgba(40, 100, 220, 0.25));
            }

            #tdvb-promo-banner .tdvb-brand-text {
                font-size: 10px !important;
                font-weight: 800 !important;
                letter-spacing: 0.6px !important;
                text-transform: uppercase !important;
                color: #0F1B3D !important;
                text-align: center !important;
                line-height: 1.2 !important;
                margin: 0 !important;
            }

            /* Main Zone (Content + Button) */
            #tdvb-promo-banner .tdvb-content-zone {
                flex: 1 1 auto;
                min-width: 0;
                display: flex !important;
                align-items: center !important;
                justify-content: space-between !important;
                padding: 14px 44px 14px 20px !important;
                gap: 20px !important;
            }

            /* Text Zone */
            #tdvb-promo-banner .tdvb-text-stack {
                display: flex !important;
                flex-direction: column !important;
                gap: 6px !important;
                min-width: 0;
                text-align: left !important;
                align-items: start !important;
            }

            #tdvb-promo-banner .tdvb-headline {
                display: block !important;
            }

            #tdvb-promo-banner .tdvb-headline span {
                font-weight: bold;
                font-size: 17px;
            }

            #tdvb-promo-banner .tdvb-discount-chip {
                background: #ffebd8 !important;
                color: #e65100 !important;
               
                padding: 2px 8px !important;
                border-radius: 10px !important;
            }

            #tdvb-promo-banner .tdvb-headline p {
                font-size: 12px !important;
                color: #555d66 !important;
                margin: 4px 0 0 !important;
                line-height: 1.45 !important;
            }

            /* Features Checkmarks */
            #tdvb-promo-banner .tdvb-feature-chips {
                display: flex !important;
                align-items: center !important;
                flex-wrap: wrap !important;
                gap: 14px !important;
                margin-top: 2px !important;
                font-size: 11.5px !important;
                color: #4a5568 !important;
            }

            #tdvb-promo-banner .tdvb-feature-chips span {
                display: inline-flex !important;
                align-items: center !important;
                gap: 5px !important;
                white-space: nowrap !important;
            }

            #tdvb-promo-banner .check-icon {
                font-size: 11px;
                font-weight: bold;
                color: green;
            }

            /* CTA Action Button */
            #tdvb-promo-banner .tdvb-btn-unlock {
                background: var(--tdvb-primary) !important;
                color: #ffffff !important;
                padding: 10px 20px !important;
                border-radius: 5px !important;
                font-size: 13px !important;
                font-weight: 600 !important;
                text-decoration: none !important;
                display: inline-flex !important;
                align-items: center !important;
                gap: 6px !important;
                white-space: nowrap !important;
                flex-shrink: 0 !important;
                box-shadow: 0 2px 4px rgba(24, 99, 220, 0.25) !important;
                transition: background-color .15s ease, transform .15s ease !important;
            }

            #tdvb-promo-banner .tdvb-btn-unlock:hover {
                background: var(--tdvb-primary-hover) !important;
                color: #ffffff !important;
                transform: translateY(-1px);
            }

            /* Close Button (×) */
            #tdvb-promo-banner .tdvb-banner-close-btn {
                position: absolute !important;
                top: 8px !important;
                right: 8px !important;
                background: transparent !important;
                border: none !important;
                color: #8c8f94 !important;
                cursor: pointer !important;
                padding: 4px !important;
                width: 24px !important;
                height: 24px !important;
                display: flex !important;
                align-items: center !important;
                justify-content: center !important;
                font-size: 18px !important;
                line-height: 1 !important;
                border-radius: 4px !important;
                transition: color .15s ease, background-color .15s ease !important;
                z-index: 10 !important;
            }

            #tdvb-promo-banner .tdvb-banner-close-btn:hover {
                color: #1d2327 !important;
                background: rgba(0, 0, 0, 0.05) !important;
            }

            /* Responsive */
            @media (max-width: 960px) {
                #tdvb-promo-banner .tdvb-brand-block {
                    width: 95px;
                    min-width: 95px;
                }
            }
            @media (max-width: 782px) {
                #tdvb-promo-banner {
                    flex-direction: column !important;
                }
                #tdvb-promo-banner .tdvb-brand-block {
                    width: 100% !important;
                    flex-direction: row !important;
                    justify-content: flex-start !important;
                    padding: 8px 16px !important;
                }
                #tdvb-promo-banner .tdvb-content-zone {
                    flex-direction: column !important;
                    align-items: flex-start !important;
                    padding: 14px 16px !important;
                }
            }
            CSS;
        }

        /** Permanent dismiss: fade out, then save via AJAX. */
        private function script(): string {
            $config = wp_json_encode(
                [
                    'ajaxUrl' => admin_url( 'admin-ajax.php' ),
                    'action'  => self::AJAX_ACTION,
                    'nonce'   => wp_create_nonce( self::AJAX_ACTION ),
                ]
            );

            return 'var tdvbPromo = ' . $config . ';' . <<<'JS'
            (function () {
                var btn = document.getElementById('tdvb-banner-close');
                if (!btn) return;
                btn.addEventListener('click', function(e) {
                    e.preventDefault();
                    var banner = document.getElementById('tdvb-promo-banner');
                    if (banner) {
                        banner.style.transition = 'opacity .25s ease, transform .25s ease';
                        banner.style.opacity    = '0';
                        banner.style.transform  = 'translateY(-6px)';
                        setTimeout(function() { banner.remove(); }, 260);
                    }
                    var fd = new FormData();
                    fd.append('action', tdvbPromo.action);
                    fd.append('nonce',  tdvbPromo.nonce);
                    fetch(tdvbPromo.ajaxUrl, {
                        method: 'POST',
                        credentials: 'same-origin',
                        body: fd
                    });
                });
            })();
            JS;
        }

        /* ------------------------------------------------------------------ */
        /*  Render Single Banner                                              */
        /* ------------------------------------------------------------------ */

        public function render(): void {
            if ( $this->should_skip() ) { return; }

            $icon_url = TDVB_DIR_URL . 'public/images/logo.svg';
            $chip     = '<span class="tdvb-discount-chip">' . esc_html__( 'FLAT 45% OFF!', '3d-viewer-block' ) . '</span>';
            ?>
            <div id="tdvb-promo-banner" class="notice">

                <!-- Left Brand Block -->
                <div class="tdvb-brand-block">
                    <div class="tdvb-logo-icon-wrap">
                        <img src="<?php echo esc_url( $icon_url ); ?>" alt="" />
                    </div>
                    <span class="tdvb-brand-text">3D Viewer</span>
                </div>

                <!-- Main Content Zone -->
                <div class="tdvb-content-zone">
                    <div class="tdvb-text-stack">
                        <div class="tdvb-headline">
                            <span class="title"><?php
                                /* translators: %s: discount badge, e.g. "FLAT 45% OFF!" */
                                echo wp_kses( sprintf( __( '3D Viewer\'s Biggest Black Friday Sale is Live – %s', '3d-viewer-block' ), $chip ), [ 'span' => [ 'class' => [] ] ] );
                            ?></span>
                            <br />
                            <p><?php esc_html_e( 'The biggest deal of the year just arrived early! This is your once-a-year opportunity to upgrade to 3D Viewer Premium at an exclusive price.', '3d-viewer-block' ); ?></p>
                        </div>
                        <div class="tdvb-feature-chips">
                            <span><strong class="check-icon">✓</strong> <?php esc_html_e( 'Hotspots & Annotations', '3d-viewer-block' ); ?></span>
                            <span><strong class="check-icon">✓</strong> <?php esc_html_e( 'Real-Time 3D Product Configuration', '3d-viewer-block' ); ?></span>
                            <span><strong class="check-icon">✓</strong> <?php esc_html_e( 'WooCommerce 3D Gallery', '3d-viewer-block' ); ?></span>
                            <span><strong class="check-icon">✓</strong> <?php esc_html_e( 'More 3D Formats', '3d-viewer-block' ); ?></span>
                            <span><strong class="check-icon">✓</strong> <?php esc_html_e( 'AR on Product Pages', '3d-viewer-block' ); ?></span>
                        </div>
                    </div>

                    <!-- Right CTA Button -->
                    <a href="<?php echo esc_url( self::COUPON_URL ); ?>" target="_blank" rel="noopener noreferrer" class="tdvb-btn-unlock">
                        <?php esc_html_e( 'Unlock PRO Features →', '3d-viewer-block' ); ?>
                    </a>
                </div>

                <!-- Dismiss Button (×) -->
                <button type="button" id="tdvb-banner-close" class="tdvb-banner-close-btn" title="<?php esc_attr_e( 'Dismiss', '3d-viewer-block' ); ?>" aria-label="<?php esc_attr_e( 'Dismiss', '3d-viewer-block' ); ?>">
                    &times;
                </button>

            </div>
            <?php
        }

        /* ------------------------------------------------------------------ */
        /*  AJAX Handler: Permanent Dismissal                                 */
        /* ------------------------------------------------------------------ */

        public function ajax_dismiss(): void {
            check_ajax_referer( self::AJAX_ACTION, 'nonce' );
            update_user_meta( get_current_user_id(), self::DISMISSED_KEY, 1 );
            wp_send_json_success();
        }
    }
}
