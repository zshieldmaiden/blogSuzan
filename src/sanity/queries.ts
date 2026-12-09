import { createClient } from '@sanity/client';
import { defaultProfile, defaultSiteSettings } from './defaults';
import type { Post, PostPreview, Profile, SiteSettings } from './types';

const projectId = import.meta.env.PUBLIC_SANITY_PROJECT_ID?.trim() ?? '';
const dataset = import.meta.env.PUBLIC_SANITY_DATASET?.trim() || 'production';
export const isSanityConfigured = /^[a-z0-9]{8}$/.test(projectId) && projectId !== 'a1b2c3d4';

const client = createClient({
	projectId: isSanityConfigured ? projectId : 'a1b2c3d4',
	dataset,
	apiVersion: '2026-03-01',
	useCdn: false,
});

export const siteSettingsQuery = `*[_type == "siteSettings" && _id == "siteSettings"][0]{
	telefon, whatsapp, eposta, adres, haritaLinki, calismaSaatleri
}`;

export const profileQuery = `*[_type == "profile" && _id == "profile"][0]{
	adSoyad, unvan, kisaTanitim, hakkimda,
	portre{asset, alt, crop, hotspot}, baro, sicilNo
}`;

export const postsQuery = `*[_type == "post" && defined(slug.current)] | order(yayinTarihi desc){
	_id, baslik, slug, ozet, kategori, yayinTarihi,
	kapakGorseli{asset, alt, crop, hotspot}
}`;

export const postsWithContentQuery = `*[_type == "post" && defined(slug.current)] | order(yayinTarihi desc){
	_id, baslik, slug, ozet, kategori, yayinTarihi, icerik,
	kapakGorseli{asset, alt, crop, hotspot}
}`;

export const postBySlugQuery = `*[_type == "post" && slug.current == $slug][0]{
	_id, baslik, slug, ozet, kategori, yayinTarihi, icerik,
	kapakGorseli{asset, alt, crop, hotspot}
}`;

const warned = new Set<string>();

function warnOnce(key: string, message: string, error?: unknown) {
	if (warned.has(key)) return;
	warned.add(key);
	if (error === undefined) console.warn(message);
	else console.warn(message, error);
}

async function fetchContent<T>(key: string, query: string, emptyValue: T, params?: Record<string, string>): Promise<T> {
	if (!isSanityConfigured) {
		warnOnce('missing-project', 'Sanity project ID is missing or still a placeholder; using local fallback content.');
		return emptyValue;
	}

	try {
		const result = params
			? await client.fetch<T>(query, params)
			: await client.fetch<T>(query);
		if (result === null || (Array.isArray(result) && result.length === 0)) {
			warnOnce(`empty-${key}`, `No published Sanity ${key} content found; using the configured empty state.`);
			return emptyValue;
		}
		return result ?? emptyValue;
	} catch (error) {
		warnOnce(`failed-${key}`, `Unable to fetch Sanity ${key}; using the configured empty state.`, error);
		return emptyValue;
	}
}

export async function getSiteSettings(): Promise<SiteSettings> {
	const settings = await fetchContent<Partial<SiteSettings> | null>('site settings', siteSettingsQuery, null);
	return {
		telefon: settings?.telefon ?? defaultSiteSettings.telefon,
		whatsapp: settings?.whatsapp ?? defaultSiteSettings.whatsapp,
		eposta: settings?.eposta ?? defaultSiteSettings.eposta,
		adres: settings?.adres ?? defaultSiteSettings.adres,
		haritaLinki: settings?.haritaLinki ?? defaultSiteSettings.haritaLinki,
		calismaSaatleri: settings?.calismaSaatleri ?? defaultSiteSettings.calismaSaatleri,
	};
}

export async function getProfile(): Promise<Profile> {
	const profile = await fetchContent<Partial<Profile> | null>('profile', profileQuery, null);
	return {
		...defaultProfile,
		...profile,
		hakkimda: profile?.hakkimda ?? defaultProfile.hakkimda,
		portre: profile?.portre ?? null,
	};
}

export async function getPosts(): Promise<PostPreview[]> {
	return fetchContent<PostPreview[]>('posts', postsQuery, []);
}

export async function getPostsWithContent(): Promise<Post[]> {
	return fetchContent<Post[]>('posts', postsWithContentQuery, []);
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
	return fetchContent<Post | null>('post detail', postBySlugQuery, null, { slug });
}
