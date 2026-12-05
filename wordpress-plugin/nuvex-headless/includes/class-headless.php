<?php
/**
 * WordPress como "cocina": redirige las páginas públicas a la tienda y cierra puertas que una
 * tienda headless no necesita (XML-RPC, lista de usuarios, versión de WordPress, editor de archivos).
 */

defined( 'ABSPATH' ) || exit;

final class Nuvex_Headless_Mode {

	public static function init() {
		// El editor de archivos del panel permite ejecutar código si roban una sesión de administrador.
		if ( ! defined( 'DISALLOW_FILE_EDIT' ) ) {
			define( 'DISALLOW_FILE_EDIT', true );
		}
		add_filter( 'xmlrpc_enabled', '__return_false' );
		add_filter( 'rest_endpoints', array( __CLASS__, 'hide_users_endpoint' ) );
		add_filter( 'the_generator', '__return_empty_string' );
		remove_action( 'wp_head', 'wp_generator' );
		add_action( 'rest_api_init', array( __CLASS__, 'restrict_cors' ), 15 );
		add_filter( 'allowed_redirect_hosts', array( __CLASS__, 'allow_store_host' ) );
		add_action( 'template_redirect', array( __CLASS__, 'redirect_to_store' ), 1 );
	}

	/** La lista de usuarios de la API revela nombres de acceso: solo para quien puede gestionarlos. */
	public static function hide_users_endpoint( $endpoints ) {
		if ( current_user_can( 'list_users' ) ) {
			return $endpoints;
		}
		foreach ( array_keys( $endpoints ) as $route ) {
			if ( 0 === strpos( $route, '/wp/v2/users' ) ) {
				unset( $endpoints[ $route ] );
			}
		}
		return $endpoints;
	}

	/**
	 * Por defecto WordPress permite que cualquier sitio llame a la API desde el navegador.
	 * Solo se permite la tienda (la tienda llama desde su servidor, que no usa CORS).
	 */
	public static function restrict_cors() {
		remove_filter( 'rest_pre_serve_request', 'rest_send_cors_headers' );
		add_filter(
			'rest_pre_serve_request',
			static function ( $served ) {
				$origin = get_http_origin();
				$store  = Nuvex_Headless_Settings::store_url();
				if ( $origin && $store && $origin === $store ) {
					header( 'Access-Control-Allow-Origin: ' . esc_url_raw( $origin ) );
					header( 'Access-Control-Allow-Credentials: true' );
					header( 'Vary: Origin', false );
				}
				return $served;
			}
		);
	}

	public static function allow_store_host( $hosts ) {
		$store = Nuvex_Headless_Settings::store_url();
		$host  = $store ? wp_parse_url( $store, PHP_URL_HOST ) : '';
		if ( $host ) {
			$hosts[] = $host;
		}
		return $hosts;
	}

	/** Visitantes → la misma página en la tienda. El panel, la API, las vistas previas y los editores no se redirigen. */
	public static function redirect_to_store() {
		$settings = Nuvex_Headless_Settings::get();
		$store    = Nuvex_Headless_Settings::store_url();
		if ( empty( $settings['redirect'] ) || ! $store ) {
			return;
		}
		if ( is_admin() || wp_doing_ajax() || wp_doing_cron() || is_preview() || current_user_can( 'edit_posts' ) || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) ) {
			return;
		}

		$path = '/';
		if ( is_singular( 'product' ) ) {
			$path = '/productos/' . get_post_field( 'post_name', get_queried_object_id() );
		} elseif ( is_tax( 'product_cat' ) ) {
			$term = get_queried_object();
			$path = '/productos?categoria=' . rawurlencode( $term->slug );
		} elseif ( function_exists( 'is_shop' ) && is_shop() ) {
			$path = '/productos';
		} elseif ( is_singular( 'post' ) ) {
			$path = '/blog/' . get_post_field( 'post_name', get_queried_object_id() );
		} elseif ( is_page() ) {
			$path = '/' . get_post_field( 'post_name', get_queried_object_id() );
		} elseif ( is_search() ) {
			$path = '/productos?q=' . rawurlencode( get_search_query() );
		}

		wp_safe_redirect( $store . $path, 301, 'Nuvex Headless' );
		exit;
	}
}
