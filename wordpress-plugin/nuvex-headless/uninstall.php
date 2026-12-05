<?php
/**
 * Al borrar el plugin desde WordPress se eliminan sus ajustes y la clave guardada.
 */

defined( 'WP_UNINSTALL_PLUGIN' ) || exit;

delete_option( 'nuvex_headless_settings' );
delete_option( 'nuvex_headless_secret' );
