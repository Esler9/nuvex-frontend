<?php
/**
 * Avisa a la tienda (POST firmado a /api/revalidate) cuando cambian productos, existencias,
 * categorías, páginas o entradas. Los avisos se juntan y se envían una sola vez al final de la
 * petición, sin hacer esperar al administrador.
 */

defined( 'ABSPATH' ) || exit;

final class Nuvex_Headless_Revalidator {

	/** @var array<string, array> Avisos pendientes de esta petición, sin repetir. */
	private static $queue = array();

	public static function init() {
		add_action( 'transition_post_status', array( __CLASS__, 'on_post_status' ), 10, 3 );
		add_action( 'woocommerce_update_product', array( __CLASS__, 'on_product' ) );
		add_action( 'woocommerce_product_set_stock', array( __CLASS__, 'on_stock' ) );
		add_action( 'woocommerce_variation_set_stock', array( __CLASS__, 'on_stock' ) );
		add_action( 'woocommerce_product_set_stock_status', array( __CLASS__, 'on_product' ) );
		add_action( 'woocommerce_variation_set_stock_status', array( __CLASS__, 'on_product' ) );
		add_action( 'created_product_cat', array( __CLASS__, 'on_category' ) );
		add_action( 'edited_product_cat', array( __CLASS__, 'on_category' ) );
		add_action( 'delete_product_cat', array( __CLASS__, 'on_category' ) );
		add_action( 'shutdown', array( __CLASS__, 'flush' ) );
	}

	private static function queue( $event, $slug = '' ) {
		$key                 = $event . ':' . $slug;
		self::$queue[ $key ] = array(
			'event' => $event,
			'slug'  => $slug,
		);
	}

	/** Productos, páginas y entradas que se publican, cambian estando publicados o dejan de estarlo. */
	public static function on_post_status( $new_status, $old_status, $post ) {
		if ( ! $post instanceof WP_Post || wp_is_post_revision( $post ) || wp_is_post_autosave( $post ) ) {
			return;
		}
		if ( 'publish' !== $new_status && 'publish' !== $old_status ) {
			return;
		}
		$types = array(
			'product' => 'product.updated',
			'page'    => 'page.updated',
			'post'    => 'post.updated',
		);
		if ( isset( $types[ $post->post_type ] ) ) {
			self::queue( $types[ $post->post_type ], $post->post_name );
		}
	}

	public static function on_product( $product_id ) {
		$product = wc_get_product( $product_id );
		if ( $product ) {
			$parent = $product->get_parent_id() ? wc_get_product( $product->get_parent_id() ) : $product;
			self::queue( 'product.updated', $parent ? $parent->get_slug() : '' );
		}
	}

	/** Cambio de existencias (por ejemplo, al entrar un pedido). */
	public static function on_stock( $product ) {
		if ( $product instanceof WC_Product ) {
			self::on_product( $product->get_id() );
		}
	}

	public static function on_category() {
		self::queue( 'category.updated' );
	}

	public static function flush() {
		if ( ! self::$queue || ! Nuvex_Headless_Settings::is_ready() ) {
			return;
		}
		// Con muchos cambios a la vez (importación), un solo aviso general basta.
		$events = count( self::$queue ) > 10 ? array( array( 'event' => 'catalog.updated' ) ) : array_values( self::$queue );
		self::$queue = array();
		foreach ( $events as $event ) {
			self::send( $event );
		}
	}

	/**
	 * Envía un aviso firmado con HMAC-SHA256. $blocking = true espera la respuesta (prueba de conexión).
	 *
	 * @return array|WP_Error
	 */
	public static function send( array $payload, $blocking = false ) {
		if ( ! Nuvex_Headless_Settings::is_ready() ) {
			return new WP_Error( 'nuvex_not_ready', 'Falta la dirección de la tienda (https) o la clave compartida.' );
		}
		$payload['timestamp'] = time();
		$body                 = wp_json_encode( $payload );
		$signature            = hash_hmac( 'sha256', $body, Nuvex_Headless_Settings::secret() );

		return wp_remote_post(
			Nuvex_Headless_Settings::store_url() . '/api/revalidate',
			array(
				'body'        => $body,
				'timeout'     => $blocking ? 10 : 3,
				'blocking'    => $blocking,
				'redirection' => 0,
				'headers'     => array(
					'Content-Type'      => 'application/json',
					'X-Nuvex-Signature' => 'sha256=' . $signature,
				),
			)
		);
	}
}
