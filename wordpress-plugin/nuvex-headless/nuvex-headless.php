<?php
/**
 * Plugin Name:       Nuvex Headless
 * Description:       Conecta WordPress y WooCommerce con la tienda Nuvex (Next.js): actualización instantánea del catálogo y modo headless seguro.
 * Version:           1.0.0
 * Requires at least: 6.4
 * Requires PHP:      7.4
 * Author:            Nuvex
 * License:           GPL-2.0-or-later
 * Text Domain:       nuvex-headless
 */

defined( 'ABSPATH' ) || exit;

define( 'NUVEX_HEADLESS_VERSION', '1.0.0' );
define( 'NUVEX_HEADLESS_DIR', plugin_dir_path( __FILE__ ) );

require_once NUVEX_HEADLESS_DIR . 'includes/class-settings.php';
require_once NUVEX_HEADLESS_DIR . 'includes/class-revalidator.php';
require_once NUVEX_HEADLESS_DIR . 'includes/class-headless.php';

Nuvex_Headless_Settings::init();
Nuvex_Headless_Revalidator::init();
Nuvex_Headless_Mode::init();

/** Al activar: valores por defecto, con el modo headless apagado hasta configurarlo. */
register_activation_hook(
	__FILE__,
	static function () {
		add_option(
			Nuvex_Headless_Settings::OPTION,
			array(
				'store_url' => '',
				'redirect'  => 0,
			)
		);
	}
);
