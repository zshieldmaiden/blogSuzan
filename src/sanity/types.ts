export interface SanityImage {
	_type?: 'image';
	asset?: { _ref?: string; _type?: 'reference' };
	alt?: string;
	crop?: Record<string, number>;
	hotspot?: Record<string, number>;
}

export interface PortableTextBlock {
	_type: string;
	_key?: string;
	style?: string;
	children?: Array<{ _type: 'span'; _key?: string; text: string; marks?: string[] }>;
	markDefs?: Array<Record<string, unknown>>;
	asset?: { _ref?: string; _type?: 'reference' };
	alt?: string;
	src?: string;
}

export interface SiteSettings {
	telefon: string;
	whatsapp: string;
	eposta: string;
	adres: string;
	haritaLinki: string;
	calismaSaatleri: string;
}

export interface Profile {
	adSoyad: string;
	unvan: string;
	kisaTanitim: string;
	hakkimda: PortableTextBlock[];
	portre: SanityImage | null;
	baro: string;
	sicilNo: string;
}

export interface PostPreview {
	_id: string;
	baslik: string;
	slug: { current: string };
	kapakGorseli: SanityImage | null;
	ozet: string;
	kategori: string;
	yayinTarihi: string;
}

export interface Post extends PostPreview {
	icerik: PortableTextBlock[];
}
