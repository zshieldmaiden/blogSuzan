import { defineArrayMember, defineField, defineType } from 'sanity';

const richTextMembers = () => [
	defineArrayMember({
		type: 'block',
		styles: [
			{ title: 'Normal', value: 'normal' },
			{ title: 'Başlık 2', value: 'h2' },
			{ title: 'Başlık 3', value: 'h3' },
			{ title: 'Alıntı', value: 'blockquote' },
		],
		lists: [
			{ title: 'Madde işaretli', value: 'bullet' },
			{ title: 'Numaralı', value: 'number' },
		],
	}),
	defineArrayMember({
		type: 'image',
		options: { hotspot: true },
		fields: [
			defineField({
				name: 'alt',
				title: 'Alternatif metin',
				type: 'string',
				validation: (rule) => rule.required(),
			}),
		],
	}),
];

const imageFields = [
	defineField({
		name: 'alt',
		title: 'Alternatif metin',
		type: 'string',
		validation: (rule) => rule.required(),
	}),
	defineField({ name: 'caption', title: 'Görsel açıklaması', type: 'string' }),
];

export const schemaTypes = [
	defineType({
		name: 'profile',
		title: 'Profil',
		type: 'document',
		fields: [
			defineField({ name: 'name', title: 'Ad soyad', type: 'string', validation: (rule) => rule.required() }),
			defineField({ name: 'title', title: 'Unvan', type: 'string', validation: (rule) => rule.required() }),
			defineField({
				name: 'portrait',
				title: 'Portre fotoğrafı',
				type: 'image',
				options: { hotspot: true },
				fields: imageFields,
			}),
			defineField({ name: 'shortIntro', title: 'Kısa tanıtım', type: 'text', rows: 3 }),
			defineField({
				name: 'about',
				title: 'Hakkımda metni',
				type: 'array',
				of: richTextMembers(),
			}),
			defineField({
				name: 'education',
				title: 'Eğitim bilgileri',
				type: 'array',
				of: [
					defineArrayMember({
						type: 'object',
						name: 'educationEntry',
						title: 'Eğitim',
						fields: [
							defineField({ name: 'institution', title: 'Kurum', type: 'string', validation: (rule) => rule.required() }),
							defineField({ name: 'program', title: 'Program / derece', type: 'string' }),
							defineField({ name: 'year', title: 'Yıl', type: 'string' }),
							defineField({ name: 'details', title: 'Açıklama', type: 'text', rows: 2 }),
						],
					}),
				],
			}),
			defineField({ name: 'barName', title: 'Baro', type: 'string' }),
			defineField({ name: 'registrationNumber', title: 'Baro sicil numarası', type: 'string' }),
			defineField({ name: 'phone', title: 'Telefon', type: 'string' }),
			defineField({ name: 'whatsapp', title: 'WhatsApp numarası', type: 'string' }),
			defineField({ name: 'email', title: 'E-posta', type: 'email' }),
			defineField({ name: 'address', title: 'Adres', type: 'text', rows: 3 }),
			defineField({ name: 'mapsUrl', title: 'Google Maps bağlantısı', type: 'url' }),
		],
	}),

	defineType({
		name: 'practiceArea',
		title: 'Çalışma alanı',
		type: 'document',
		fields: [
			defineField({ name: 'title', title: 'Başlık', type: 'string', validation: (rule) => rule.required() }),
			defineField({ name: 'shortDescription', title: 'Kısa açıklama', type: 'text', rows: 3, validation: (rule) => rule.required() }),
			defineField({
				name: 'detailedDescription',
				title: 'Detaylı açıklama',
				type: 'array',
				of: richTextMembers(),
			}),
			defineField({
				name: 'order',
				title: 'Sıra numarası',
				type: 'number',
				validation: (rule) => rule.integer().min(0),
			}),
		],
		orderings: [{ title: 'Sıra numarası', name: 'orderAsc', by: [{ field: 'order', direction: 'asc' }] }],
	}),

	defineType({
		name: 'post',
		title: 'Makale',
		type: 'document',
		fields: [
			defineField({ name: 'title', title: 'Başlık', type: 'string', validation: (rule) => rule.required() }),
			defineField({
				name: 'slug',
				title: 'Slug',
				type: 'slug',
				options: { source: 'title', maxLength: 96 },
				validation: (rule) => rule.required(),
			}),
			defineField({
				name: 'coverImage',
				title: 'Kapak görseli',
				type: 'image',
				options: { hotspot: true },
				fields: imageFields,
			}),
			defineField({ name: 'excerpt', title: 'Özet', type: 'text', rows: 3, validation: (rule) => rule.required() }),
			defineField({
				name: 'body',
				title: 'İçerik',
				type: 'array',
				of: richTextMembers(),
			}),
			defineField({ name: 'category', title: 'Kategori', type: 'string' }),
			defineField({ name: 'publishedAt', title: 'Yayın tarihi', type: 'datetime', validation: (rule) => rule.required() }),
		],
		preview: {
			select: { title: 'title', subtitle: 'category', media: 'coverImage' },
		},
	}),

	defineType({
		name: 'faq',
		title: 'Sık sorulan soru',
		type: 'document',
		fields: [
			defineField({ name: 'question', title: 'Soru', type: 'string', validation: (rule) => rule.required() }),
			defineField({ name: 'answer', title: 'Cevap', type: 'text', rows: 4, validation: (rule) => rule.required() }),
			defineField({
				name: 'order',
				title: 'Sıra numarası',
				type: 'number',
				validation: (rule) => rule.integer().min(0),
			}),
		],
		orderings: [{ title: 'Sıra numarası', name: 'orderAsc', by: [{ field: 'order', direction: 'asc' }] }],
	}),
];