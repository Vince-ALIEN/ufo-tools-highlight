<?php
/**
 * Front-end override for `ufo-highlight/card-switcher-item`.
 *
 * The block stays a normal static block (title/badge/description/CTA are
 * still authored with RichText and frozen into post_content by save.js —
 * touching that would have broken editing, see below). This file only
 * swaps the single `<img>` tag save.js produces for a `wp_get_attachment_image()`
 * call, so the card photo gets a real responsive `srcset` instead of the one
 * fixed-resolution URL the editor stored. It also drops an overlay color
 * that is not a palette slug, and applies the
 * `ufo_tools_highlight_card_button_classes` filter to the button. Everything
 * else in $content (the frozen markup) is passed through untouched.
 *
 * A first attempt made this a fully dynamic block (render.php generating
 * *all* the markup, save() returning null) so wp_get_attachment_image()
 * could be used server-side. That broke editing: badge/title/description/
 * ctaText are declared with `source: "html"`, meaning their value is read
 * back from save()'s rendered output, not stored as plain JSON attributes —
 * with save() returning null there was nowhere left to persist them. This
 * surgical, content-preserving approach avoids that entirely.
 *
 * @see https://github.com/WordPress/gutenberg/blob/trunk/docs/reference-guides/block-api/block-metadata.md#render
 */

defined( 'ABSPATH' ) || exit;

// Contenu enregistré avant 1.0.0 : étiquette replacée avant le titre
// (voir includes/legacy-markup.php, chargé à partir de WordPress 6.2).
if ( class_exists( 'Ufo_Tools_Highlight_Legacy_Markup' ) ) {
	$content = Ufo_Tools_Highlight_Legacy_Markup::move_badge_above_title( $content );
}

// Couleur du voile : un slug de la palette (save.js l'écrit en variable CSS).
// Une valeur qui n'est pas un slug est retirée du style de la carte.
$overlay_color = (string) ( $attributes['overlayColor'] ?? '' );
if ( '' !== $overlay_color && ! preg_match( '/^[a-z0-9-]+$/', $overlay_color ) ) {
	$content = (string) preg_replace( '/--ufo-card-overlay:[^;"]*;?/', '', $content );
}

// Bouton : structure ufo-button (`btn is-style-light`, voir card-style.js).
// Filtre `ufo_tools_highlight_card_button_classes` : style selon le thème.
$button_classes = (string) apply_filters( 'ufo_tools_highlight_card_button_classes', 'btn is-style-light', $attributes );
if ( 'btn is-style-light' !== $button_classes ) {
	$content = str_replace(
		'ufo-card-switcher__cta btn is-style-light ',
		'ufo-card-switcher__cta ' . esc_attr( $button_classes ) . ' ',
		$content
	);
}

$image_id = absint( $attributes['imageId'] ?? 0 );

if ( empty( $image_id ) ) {
	echo $content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	return;
}

// Largeur d'affichage de la photo : la carte ouverte (jusqu'à 800 px) ou,
// carte fermée, la largeur qu'il faut à la photo pour couvrir 480 px de haut
// (object-cover). Sans cela, « sizes="auto" » (WordPress 6.7, images en
// chargement différé) fait choisir au navigateur une image à la largeur de
// la carte fermée (environ 240 px), agrandie et donc floue.
$image_meta  = wp_get_attachment_metadata( $image_id );
$cover_width = 800;
if ( ! empty( $image_meta['width'] ) && ! empty( $image_meta['height'] ) ) {
	$cover_width = max( $cover_width, (int) ceil( 480 * $image_meta['width'] / $image_meta['height'] ) );
}

add_filter( 'wp_img_tag_add_auto_sizes', '__return_false' );
$responsive_image = wp_get_attachment_image(
	$image_id,
	'large',
	false,
	array(
		'alt'      => $attributes['imageAlt'] ?? '',
		'class'    => 'ufo-card-switcher__image not-prose absolute inset-0 h-full w-full object-cover',
		'sizes'    => sprintf( '(max-width: 639px) 100vw, %dpx', $cover_width ),
		'loading'  => 'lazy',
		'decoding' => 'async',
	)
);
remove_filter( 'wp_img_tag_add_auto_sizes', '__return_false' );

// Image supprimée de la médiathèque : on garde l'<img> enregistrée.
if ( '' === $responsive_image ) {
	echo $content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	return;
}

// Callback et non chaîne de remplacement : un « $0 » ou « \1 » dans le texte
// alternatif serait remplacé par la balise d'origine, au milieu de l'attribut.
$updated_content = preg_replace_callback(
	'/<img\b[^>]*class="[^"]*not-prose absolute inset-0 h-full w-full object-cover[^"]*"[^>]*\/?>/',
	static function () use ( $responsive_image ) {
		return $responsive_image;
	},
	$content,
	1
);

echo null !== $updated_content ? $updated_content : $content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
