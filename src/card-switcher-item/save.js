import { RichText, useBlockProps } from '@wordpress/block-editor';
import {
	CTA_CLASS,
	CTA_ICON_CLASS,
	ChevronIcon,
	overlayClass,
	overlayStyle,
} from './card-style';

export default function save( { attributes } ) {
	const {
		groupId,
		defaultOpen,
		imageUrl,
		imageAlt,
		badge,
		title,
		description,
		ctaText,
		linkUrl,
		linkNewTab,
		overlayColor,
	} = attributes;

	// Dans un sélecteur, `name` relie les cartes en accordéon exclusif. Une
	// carte seule (cellule ufo Row…) n'en a pas : elle s'ouvre et se ferme
	// indépendamment des autres cartes seules de la page.
	const groupName = groupId ? `ufo-card-switcher-${ groupId }` : undefined;

	const blockProps = useBlockProps.save( {
		className:
			'group relative flex flex-1 flex-col justify-end overflow-hidden rounded-2xl bg-slate-900 transition-all duration-500 ease-in-out motion-reduce:transition-none min-w-[220px] min-h-[480px] sm:h-[480px] sm:min-h-0',
		name: groupName,
		open: defaultOpen || undefined,
		style: overlayStyle( overlayColor ),
	} );

	const hasBadge = badge && badge.trim().length > 0;
	const hasDescription = description && description.trim().length > 0;
	const hasCta = ctaText && ctaText.trim().length > 0;

	return (
		<details { ...blockProps }>
			<summary className="block cursor-pointer list-none rounded-2xl p-6 pb-0 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-background">
				{ imageUrl && (
					<img
						src={ imageUrl }
						alt={ imageAlt || '' }
						className="not-prose absolute inset-0 h-full w-full object-cover"
						loading="lazy"
					/>
				) }
				<span
					className={ overlayClass( overlayColor ) }
					aria-hidden="true"
				/>
				{ hasBadge && (
					<RichText.Content
						tagName="span"
						className="ufo-card-switcher__badge inline-block w-fit rounded-full border border-background/40 bg-background/20 px-3 py-1 text-xs font-semibold text-background"
						value={ badge }
					/>
				) }
				<RichText.Content
					tagName="h3"
					className="ufo-card-switcher__title not-prose relative mb-6 text-xl font-semibold leading-tight text-background sm:text-2xl"
					value={ title }
				/>
			</summary>
			<div className="ufo-card-switcher__panel relative hidden flex-col items-start gap-3 px-6 pb-6 pt-3 group-open:flex">
				{ hasDescription && (
					<RichText.Content
						tagName="p"
						className="ufo-card-switcher__description not-prose m-0 text-base leading-relaxed text-background"
						value={ description }
					/>
				) }
				{ hasCta &&
					( linkUrl ? (
						<a
							className={ CTA_CLASS }
							href={ linkUrl }
							target={ linkNewTab ? '_blank' : undefined }
							rel={
								linkNewTab ? 'noopener noreferrer' : undefined
							}
						>
							<RichText.Content
								tagName="span"
								className="ufo-card-switcher__cta-text"
								value={ ctaText }
							/>
							<span
								className={ CTA_ICON_CLASS }
								aria-hidden="true"
							>
								<ChevronIcon />
							</span>
						</a>
					) : (
						<span className={ CTA_CLASS }>
							<RichText.Content
								tagName="span"
								className="ufo-card-switcher__cta-text"
								value={ ctaText }
							/>
							<span
								className={ CTA_ICON_CLASS }
								aria-hidden="true"
							>
								<ChevronIcon />
							</span>
						</span>
					) ) }
			</div>
		</details>
	);
}
