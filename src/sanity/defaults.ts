import type { PortableTextBlock } from './types';

export const defaultSiteSettings = {
	telefon: '',
	whatsapp: '',
	eposta: '',
	adres: '',
	haritaLinki: '',
	calismaSaatleri: '',
};

export const defaultProfile = {
	adSoyad: 'Av. Suzan Öztürk',
	unvan: 'Ceza Avukatı',
	kisaTanitim: 'Ceza yargılamasının her aşamasında, hakkınızı bilerek savunun.',
	hakkimda: [
		{
			_type: 'block',
			_key: 'hakkimda-1',
			style: 'normal',
			children: [{ _type: 'span', _key: 'hakkimda-1-1', text: 'Ben Avukat Suzan Öztürk. Ceza yargılamasında dikkatli dosya incelemesini, açık iletişimi ve her kişinin koşullarını gözeten bir çalışma biçimini önemsiyorum.', marks: [] }],
			markDefs: [],
		},
		{
			_type: 'block',
			_key: 'hakkimda-2',
			style: 'normal',
			children: [{ _type: 'span', _key: 'hakkimda-2-1', text: 'Hukuki sürecin anlaşılır olması ve hakların zamanında kullanılabilmesi için dosyayı başından sonuna kadar özenle takip ediyorum.', marks: [] }],
			markDefs: [],
		},
	] satisfies PortableTextBlock[],
	portre: null,
	baro: '',
	sicilNo: '',
};
