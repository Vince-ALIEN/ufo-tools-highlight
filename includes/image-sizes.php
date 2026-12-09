<?php
/**
 * Card photos: no `sizes="auto"`.
 *
 * WordPress 6.7 prefixes the `sizes` of lazy-loaded images with `auto`: the
 * browser then picks the image from its rendered width. A collapsed card is
 * about 240 px wide but 480 px high, and its photo covers it (object-cover):
 * the image picked for 240 px is stretched, hence blurry. The card's
 * render.php sets the right `sizes`; this filter removes the `auto` that the
 * content filter (wp_filter_content_tags) adds back, on card photos only.
 *
 * @package UfoToolsHighlight
 */

defined( 'ABSPATH' ) || exit;

if ( ! function_exists( 'ufo_tools_highlight_card_image_sizes' ) ) :
	/**
	 * Removes `auto` from a card photo's `sizes`.
	 *
	 * @param string $image An `<img>` tag of the content.
	 * @return string
	 */
	function ufo_tools_highlight_card_image_sizes( $image ) {
		if ( false === strpos( $image, 'ufo-card-switcher__image' ) ) {
			return $image;
		}

		$processor = new WP_HTML_Tag_Processor( $image );
		if ( ! $processor->next_tag( 'IMG' ) ) {
			return $image;
		}
		$sizes = $processor->get_attribute( 'sizes' );
		if ( is_string( $sizes ) && 0 === stripos( ltrim( $sizes ), 'auto' ) ) {
			$parts = explode( ',', $sizes, 2 );
			$processor->set_attribute( 'sizes', isset( $parts[1] ) ? trim( $parts[1] ) : '100vw' );
		}
		return $processor->get_updated_html();
	}
endif;
add_filter( 'wp_content_img_tag', 'ufo_tools_highlight_card_image_sizes', 20 );
