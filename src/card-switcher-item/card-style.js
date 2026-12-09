/**
 * Voile et bouton de la carte, partagés par save.js et edit.js.
 *
 * Voile : couleur de la palette du thème choisie dans l'éditeur (attribut
 * `overlayColor`, un slug), passée en variable CSS `--ufo-card-overlay`, comme
 * le fond des cartes d'Ufo Tools Bento ; sans couleur choisie, le voile
 * ardoise d'origine. Seules les couleurs assez contrastées avec le texte
 * blanc des cartes sont proposées (WCAG AA, mêmes règles que le bento).
 *
 * Bouton : structure du bloc ufo-button d'Ufo Tools Blocks (`.btn` +
 * `.btn__icon`), stylée par le thème comme ses autres boutons ; style clair,
 * les cartes étant foncées (filtre PHP `ufo_tools_highlight_card_button_classes`
 * pour en changer).
 */

export const OVERLAY_DEFAULT =
	'absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-transparent';
export const OVERLAY_COLOR =
	'absolute inset-0 bg-gradient-to-t from-(--ufo-card-overlay)/85 via-(--ufo-card-overlay)/35 to-transparent';

export const overlayClass = ( overlayColor ) =>
	overlayColor ? OVERLAY_COLOR : OVERLAY_DEFAULT;

export const overlayStyle = ( overlayColor ) =>
	overlayColor
		? {
				'--ufo-card-overlay': `var(--wp--preset--color--${ overlayColor })`,
		  }
		: undefined;

export const CTA_CLASS =
	'ufo-card-switcher__cta btn is-style-light not-prose inline-flex w-fit items-center gap-2 no-underline';
export const CTA_ICON_CLASS =
	'btn__icon h-4 w-4 flex items-center justify-center group-hover:scale-110 transition duration-700 ease-in-out motion-reduce:transition-none';

// Chevron Lucide, comme l'icône par défaut des boutons ufo-button.
export function ChevronIcon() {
	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			width="24"
			height="24"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
			className="lucide lucide-chevron-right stroke-current size-4"
			aria-hidden="true"
			focusable="false"
		>
			<path d="m9 18 6-6-6-6" />
		</svg>
	);
}

// Contraste avec le texte blanc (WCAG), comme Ufo Tools Bento.
export function contrastWithWhite( color ) {
	let hex = String( color ).replace( '#', '' );
	if ( hex.length === 3 ) {
		hex = hex.replace( /./g, '$&$&' );
	}
	if ( ! /^[0-9a-f]{6}$/i.test( hex ) ) {
		return 0;
	}
	const luminance = [ 0.2126, 0.7152, 0.0722 ].reduce( ( sum, weight, i ) => {
		const channel = parseInt( hex.substr( i * 2, 2 ), 16 ) / 255;
		return (
			sum +
			weight *
				( channel <= 0.03928
					? channel / 12.92
					: ( ( channel + 0.055 ) / 1.055 ) ** 2.4 )
		);
	}, 0 );
	return 1.05 / ( luminance + 0.05 );
}
