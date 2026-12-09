import { createImageUrlBuilder } from '@sanity/image-url';
import type { SanityImage } from './types';
import { isSanityConfigured } from './queries';

const builder = createImageUrlBuilder({
	projectId: isSanityConfigured ? import.meta.env.PUBLIC_SANITY_PROJECT_ID : 'a1b2c3d4',
	dataset: import.meta.env.PUBLIC_SANITY_DATASET?.trim() || 'production',
});

export function sanityImageUrl(image: SanityImage | null | undefined, width: number, height?: number) {
	const assetRef = image?.asset?._ref;
	if (!assetRef || !isSanityConfigured) return undefined;

	const source = { ...image, asset: { _type: 'reference' as const, _ref: assetRef } };
	const imageBuilder = builder.image(source).width(width).auto('format').format('webp');
	if (height) imageBuilder.height(height).fit('crop');
	return imageBuilder.url();
}
