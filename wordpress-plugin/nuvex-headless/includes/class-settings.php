<?php
/**
 * Ajustes → Nuvex Headless: dirección de la tienda, clave compartida, modo headless y prueba de conexión.
 */

defined( 'ABSPATH' ) || exit;

final class Nuvex_Headless_Settings {

	const OPTION        = 'nuvex_headless_settings';
	const SECRET_OPTION = 'nuvex_headless_secret';
	const PAGE          = 'nuvex-headless';

	public static function init() {
		add_action( 'admin_menu', array( __CLASS__, 'menu' ) );
		add_action( 'admin_init', array( __CLASS__, 'register' ) );
		add_action( 'admin_post_nuvex_headless_test', array( __CLASS__, 'test_connection' ) );
	}

	/** Ajustes guardados, con valores por defecto. */
	public static function get() {
		$saved = get_option( self::OPTION, array() );
		return wp_parse_args(
			is_array( $saved ) ? $saved : array(),
			array(
				'store_url' => '',
				'redirect'  => 0,
			)
		);
	}

	/** Dirección de la tienda sin barra final, o '' si no es https válida. */
	public static function store_url() {
		$url = untrailingslashit( (string) self::get()['store_url'] );
		return ( $url && 0 === strpos( $url, 'https://' ) && wp_http_validate_url( $url ) ) ? $url : '';
	}

	/**
	 * Clave compartida. Preferible definirla en wp-config.php:
	 *   define( 'NUVEX_REVALIDATE_SECRET', '...' );
	 * Si no, se usa la guardada en esta pantalla (nunca se vuelve a mostrar).
	 */
	public static function secret() {
		if ( defined( 'NUVEX_REVALIDATE_SECRET' ) && is_string( NUVEX_REVALIDATE_SECRET ) ) {
			return NUVEX_REVALIDATE_SECRET;
		}
		return (string) get_option( self::SECRET_OPTION, '' );
	}

	public static function is_ready() {
		return '' !== self::store_url() && strlen( self::secret() ) >= 32;
	}

	public static function menu() {
		add_options_page( 'Nuvex Headless', 'Nuvex Headless', 'manage_options', self::PAGE, array( __CLASS__, 'render' ) );
	}

	public static function register() {
		register_setting(
			'nuvex_headless',
			self::OPTION,
			array(
				'type'              => 'array',
				'sanitize_callback' => array( __CLASS__, 'sanitize' ),
				'default'           => array(),
			)
		);
	}

	/** Limpia lo enviado y guarda la clave aparte (sin cargarla en cada página: autoload desactivado). */
	public static function sanitize( $input ) {
		$input     = is_array( $input ) ? $input : array();
		$store_url = isset( $input['store_url'] ) ? esc_url_raw( trim( (string) $input['store_url'] ), array( 'https' ) ) : '';
		if ( $store_url && 0 !== strpos( $store_url, 'https://' ) ) {
			add_settings_error( self::OPTION, 'store_url', 'La dirección de la tienda debe empezar con https://' );
			$store_url = '';
		}

		$secret = isset( $input['secret'] ) ? trim( (string) $input['secret'] ) : '';
		if ( '' !== $secret && ! defined( 'NUVEX_REVALIDATE_SECRET' ) ) {
			if ( strlen( $secret ) < 32 ) {
				add_settings_error( self::OPTION, 'secret', 'La clave debe tener al menos 32 caracteres.' );
			} else {
				update_option( self::SECRET_OPTION, $secret, false );
			}
		}

		return array(
			'store_url' => untrailingslashit( $store_url ),
			'redirect'  => empty( $input['redirect'] ) ? 0 : 1,
		);
	}

	/** Envía un aviso de prueba firmado y vuelve a la pantalla con el resultado. */
	public static function test_connection() {
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( 'No tienes permiso para esto.', 403 );
		}
		check_admin_referer( 'nuvex_headless_test' );

		$result = Nuvex_Headless_Revalidator::send( array( 'event' => 'ping' ), true );
		if ( is_wp_error( $result ) ) {
			$status = 'error:' . $result->get_error_message();
		} else {
			$code   = (int) wp_remote_retrieve_response_code( $result );
			$status = 200 === $code ? 'ok' : 'error:La tienda respondió ' . $code;
		}
		set_transient( 'nuvex_headless_test_' . get_current_user_id(), $status, 60 );
		wp_safe_redirect( admin_url( 'options-general.php?page=' . self::PAGE ) );
		exit;
	}

	public static function render() {
		if ( ! current_user_can( 'manage_options' ) ) {
			return;
		}
		$settings    = self::get();
		$from_config = defined( 'NUVEX_REVALIDATE_SECRET' );
		$has_secret  = strlen( self::secret() ) >= 32;
		$test        = get_transient( 'nuvex_headless_test_' . get_current_user_id() );
		delete_transient( 'nuvex_headless_test_' . get_current_user_id() );
		?>
		<div class="wrap">
			<h1>Nuvex Headless</h1>
			<p>Conecta WooCommerce con tu tienda: cuando cambias un producto, una categoría o una página, la tienda se actualiza al momento.</p>

			<?php if ( 'ok' === $test ) : ?>
				<div class="notice notice-success"><p><strong>Conexión correcta.</strong> La tienda recibió el aviso de prueba.</p></div>
			<?php elseif ( is_string( $test ) && 0 === strpos( $test, 'error:' ) ) : ?>
				<div class="notice notice-error"><p><strong>No se pudo conectar:</strong> <?php echo esc_html( substr( $test, 6 ) ); ?></p></div>
			<?php endif; ?>

			<form method="post" action="options.php">
				<?php settings_fields( 'nuvex_headless' ); ?>
				<table class="form-table" role="presentation">
					<tr>
						<th scope="row"><label for="nuvex-store-url">Dirección de la tienda</label></th>
						<td>
							<input type="url" id="nuvex-store-url" class="regular-text" name="<?php echo esc_attr( self::OPTION ); ?>[store_url]" value="<?php echo esc_attr( $settings['store_url'] ); ?>" placeholder="https://nuvex.sbs" />
							<p class="description">La tienda Next.js, con https y sin barra al final.</p>
						</td>
					</tr>
					<tr>
						<th scope="row"><label for="nuvex-secret">Clave compartida</label></th>
						<td>
							<?php if ( $from_config ) : ?>
								<p><span class="dashicons dashicons-lock"></span> Definida en <code>wp-config.php</code> (recomendado).</p>
							<?php else : ?>
								<input type="password" id="nuvex-secret" class="regular-text" name="<?php echo esc_attr( self::OPTION ); ?>[secret]" value="" autocomplete="new-password" placeholder="<?php echo $has_secret ? esc_attr( 'Guardada · escribe una nueva para cambiarla' ) : ''; ?>" />
								<p class="description">La misma que <code>NUVEX_REVALIDATE_SECRET</code> en el servidor de la tienda (mínimo 32 caracteres). Mejor aún: defínela en <code>wp-config.php</code> con <code>define( 'NUVEX_REVALIDATE_SECRET', '...' );</code></p>
							<?php endif; ?>
						</td>
					</tr>
					<tr>
						<th scope="row">Modo headless</th>
						<td>
							<label><input type="checkbox" name="<?php echo esc_attr( self::OPTION ); ?>[redirect]" value="1" <?php checked( 1, (int) $settings['redirect'] ); ?> /> Enviar a los visitantes a la tienda</label>
							<p class="description">Las páginas públicas de WordPress redirigen a la tienda (evita contenido duplicado en Google). El panel de WordPress, la API y las vistas previas siguen funcionando. Actívalo cuando la tienda ya esté publicada.</p>
						</td>
					</tr>
				</table>
				<?php submit_button( 'Guardar ajustes' ); ?>
			</form>

			<h2>Probar conexión</h2>
			<?php if ( self::is_ready() ) : ?>
				<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
					<input type="hidden" name="action" value="nuvex_headless_test" />
					<?php wp_nonce_field( 'nuvex_headless_test' ); ?>
					<?php submit_button( 'Enviar aviso de prueba', 'secondary', 'submit', false ); ?>
				</form>
			<?php else : ?>
				<p>Guarda la dirección de la tienda (https) y la clave compartida para probar la conexión.</p>
			<?php endif; ?>
		</div>
		<?php
	}
}
