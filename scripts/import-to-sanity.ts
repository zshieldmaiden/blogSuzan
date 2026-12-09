import { createClient } from '@sanity/client';
import { markdownToPortableText } from '@portabletext/markdown';
import matter from 'gray-matter';
import { Buffer } from 'node:buffer';
import { readdir, readFile, stat } from 'node:fs/promises';
import { basename, dirname, extname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defaultProfile, defaultSiteSettings } from '../src/sanity/defaults.ts';
import { slugifyTurkish } from '../src/sanity/slugify.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const projectId = process.env.PUBLIC_SANITY_PROJECT_ID?.trim() ?? '';
const dataset = process.env.PUBLIC_SANITY_DATASET?.trim() || 'production';
const token = process.env.SANITY_WRITE_TOKEN?.trim() ?? '';

if (!/^[a-z0-9]{8}$/.test(projectId) || projectId === 'a1b2c3d4') {
	throw new Error('PUBLIC_SANITY_PROJECT_ID alanına gerçek Sanity proje kimliğini yazın.');
}
if (!token) {
	throw new Error('SANITY_WRITE_TOKEN boş. Sanity Editor yetkili tokenınızı .env dosyasına ekleyin.');
}

const client = createClient({
	projectId,
	dataset,
	apiVersion: '2026-03-01',
	useCdn: false,
	token,
});

type PortableNode = Record<string, unknown> & { _type?: string; src?: string; alt?: string };

async function findMarkdownFiles(directory: string): Promise<string[]> {
	const entries = await readdir(directory, { withFileTypes: true });
	const files = await Promise.all(entries.map(async (entry) => {
		const path = resolve(directory, entry.name);
		if (entry.isDirectory()) return findMarkdownFiles(path);
		return entry.isFile() && extname(entry.name).toLowerCase() === '.md' ? [path] : [];
	}));
	return files.flat().sort();
}

async function uploadImageSource(source: string, sourceFile: string): Promise<{ id: string; filename: string }> {
	let image: Buffer;
	let filename: string;
	if (/^https:\/\//i.test(source)) {
		const response = await fetch(source, { signal: AbortSignal.timeout(15_000) });
		if (!response.ok) throw new Error(`Makale görseli indirilemedi (${response.status}): ${source}`);
		const contentType = response.headers.get('content-type') ?? '';
		if (!contentType.startsWith('image/')) throw new Error(`Makale görseli bir resim değil: ${source}`);
		image = Buffer.from(await response.arrayBuffer());
		filename = basename(new URL(source).pathname) || 'makale-gorseli';
	} else {
		const sourceDirectory = dirname(sourceFile);
		const imagePath = source.startsWith('/')
			? resolve(root, 'public', source.slice(1))
			: resolve(sourceDirectory, source);
		const allowedDirectory = source.startsWith('/') ? resolve(root, 'public') : sourceDirectory;
		const pathFromSource = relative(allowedDirectory, imagePath);
		if (pathFromSource.startsWith('..')) {
			throw new Error(`Makale görseli kaynak klasörünün dışına çıkamaz: ${source}`);
		}
		image = await readFile(imagePath);
		filename = basename(imagePath);
	}

	if (image.byteLength > 20 * 1024 * 1024) throw new Error(`Makale görseli 20 MB sınırını aşıyor: ${filename}`);
	const asset = await client.assets.upload('image', image, { filename });
	return { id: asset._id, filename };
}

async function uploadMarkdownImages(blocks: PortableNode[], sourceFile: string): Promise<PortableNode[]> {
	for (const block of blocks) {
		if (block._type !== 'image' || !block.src) continue;

		const { id, filename } = await uploadImageSource(block.src, sourceFile);
		block.asset = { _type: 'reference', _ref: id };
		block.alt = block.alt?.trim() || basename(filename, extname(filename)).replace(/[-_]+/g, ' ');
		delete block.src;
	}
	return blocks;
}

async function getCoverImage(data: Record<string, unknown>, sourceFile: string) {
	const cover = data.kapakGorseli ?? data.coverImage ?? data.image;
	const coverObject = typeof cover === 'object' && cover !== null
		? cover as { src?: unknown; url?: unknown; alt?: unknown }
		: undefined;
	const source = typeof cover === 'string'
		? cover
		: typeof coverObject?.src === 'string'
			? coverObject.src
			: typeof coverObject?.url === 'string'
				? coverObject.url
				: '';
	if (!source) return undefined;

	const { id, filename } = await uploadImageSource(source, sourceFile);
	const alt = String(coverObject?.alt ?? data.kapakGorseliAlt ?? data.coverAlt ?? '')
		.trim() || basename(filename, extname(filename)).replace(/[-_]+/g, ' ');
	return {
		_type: 'image',
		asset: { _type: 'reference', _ref: id },
		alt,
	};
}

async function importProfile() {
	const { portre: _portre, ...profile } = defaultProfile;
	await client.createOrReplace({
		_id: 'profile',
		_type: 'profile',
		...profile,
		baro: profile.baro || undefined,
		sicilNo: profile.sicilNo || undefined,
	});
	console.info('Profil içeriği aktarıldı. Portre alanı isteğe bağlıdır.');
}

async function importSettings() {
	const hasRequiredValues = Boolean(
		defaultSiteSettings.telefon
		&& /^90\d{10}$/.test(defaultSiteSettings.whatsapp)
		&& /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(defaultSiteSettings.eposta)
		&& defaultSiteSettings.adres,
	);
	if (!hasRequiredValues) {
		console.warn('Mevcut kaynaklarda gerçek iletişim bilgileri yok; siteSettings aktarılmadı. İletişim Bilgileri belgesini Studio’da oluşturun.');
		return;
	}
	await client.createOrReplace({
		_id: 'siteSettings',
		_type: 'siteSettings',
		...defaultSiteSettings,
	});
	console.info('İletişim bilgileri aktarıldı.');
}

async function importPosts() {
	const contentDirectory = resolve(root, 'src/content/blog');
	try {
		await stat(contentDirectory);
	} catch (error) {
		if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
			console.warn('src/content/blog klasörü bulunamadı; aktarılacak yerel makale yok.');
			return;
		}
		throw error;
	}

	const markdownFiles = await findMarkdownFiles(contentDirectory);
	if (!markdownFiles.length) {
		console.warn('src/content/blog içinde Markdown makalesi bulunamadı.');
		return;
	}

	for (const file of markdownFiles) {
		const source = await readFile(file, 'utf8');
		const { data, content } = matter(source);
		const title = String(data.title ?? data.baslik ?? '').trim();
		if (!title) {
			console.warn(`Başlık alanı bulunamadığı için makale atlandı: ${relative(root, file)}`);
			continue;
		}

		const slugValue = data.slug && typeof data.slug === 'object'
			? data.slug.current
			: data.slug;
		const slug = slugifyTurkish(String(slugValue || title));
		if (!slug) {
			console.warn(`Slug oluşturulamadığı için makale atlandı: ${relative(root, file)}`);
			continue;
		}

		const modifiedAt = (await stat(file)).mtime;
		const rawDate = data.yayinTarihi ?? data.publishedAt ?? data.date ?? modifiedAt;
		const publishDate = new Date(rawDate);
		if (Number.isNaN(publishDate.getTime())) {
			throw new Error(`Yayın tarihi geçersiz: ${relative(root, file)}`);
		}

		const blocks = markdownToPortableText(content) as PortableNode[];
		const body = await uploadMarkdownImages(blocks, file);
		const cover = await getCoverImage(data, file);
		const excerpt = String(data.ozet ?? data.excerpt ?? '').trim().slice(0, 250);
		const sourceCategory = data.kategori ?? data.category;
		const category = ['Ceza Hukuku', 'Ceza Muhakemesi', 'Bilişim Suçları', 'Genel'].includes(sourceCategory)
			? sourceCategory
			: 'Genel';

		await client.createOrReplace({
			_id: `post-${slug}`,
			_type: 'post',
			baslik: title,
			slug: { _type: 'slug', current: slug },
			...(cover ? { kapakGorseli: cover } : {}),
			...(excerpt ? { ozet: excerpt } : {}),
			icerik: body,
			kategori: category,
			yayinTarihi: publishDate.toISOString(),
		});
		console.info(`Makale aktarıldı: ${title}`);
	}
}

await importSettings();
await importProfile();
await importPosts();
