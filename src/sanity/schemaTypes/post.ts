import { defineField, defineType } from 'sanity';
import { slugifyTurkish } from '../slugify';
import { portableTextMembers } from './portableText';

export const post = defineType({
	name: 'post',
	title: 'Makale',
	type: 'document',
	fields: [
		defineField({
			name: 'baslik',
			title: 'Başlık',
			type: 'string',
			validation: (rule) => rule.required(),
		}),
		defineField({
			name: 'slug',
			title: 'Bağlantı adı',
			type: 'slug',
			options: {
				source: 'baslik',
				maxLength: 96,
				slugify: slugifyTurkish,
			},
			validation: (rule) => rule.required(),
		}),
		defineField({
			name: 'kapakGorseli',
			title: 'Kapak görseli',
			type: 'image',
			options: { hotspot: true },
			fields: [
				defineField({
					name: 'alt',
					title: 'Alternatif metin',
					type: 'string',
					validation: (rule) => rule.required().error('Kapak görseli için alternatif metin girin.'),
				}),
			],
		}),
		defineField({
			name: 'ozet',
			title: 'Özet',
			type: 'text',
			rows: 3,
			validation: (rule) => rule.max(250).error('Özet en fazla 250 karakter olabilir.'),
		}),
		defineField({
			name: 'icerik',
			title: 'İçerik',
			type: 'array',
			of: portableTextMembers(),
		}),
		defineField({
			name: 'kategori',
			title: 'Kategori',
			type: 'string',
			options: {
				list: ['Ceza Hukuku', 'Ceza Muhakemesi', 'Bilişim Suçları', 'Genel'],
			},
			initialValue: 'Genel',
			validation: (rule) => rule.required(),
		}),
		defineField({
			name: 'yayinTarihi',
			title: 'Yayın tarihi',
			type: 'datetime',
			initialValue: () => new Date().toISOString(),
			validation: (rule) => rule.required(),
		}),
	],
	orderings: [
		{
			title: 'Yayın tarihi (yeniden eskiye)',
			name: 'yayinTarihiDesc',
			by: [{ field: 'yayinTarihi', direction: 'desc' }],
		},
	],
	preview: {
		select: { title: 'baslik', subtitle: 'yayinTarihi', media: 'kapakGorseli' },
		prepare({ title, subtitle, media }) {
			const date = typeof subtitle === 'string'
				? new Intl.DateTimeFormat('tr-TR', { dateStyle: 'medium' }).format(new Date(subtitle))
				: 'Yayın tarihi yok';
			return { title: title || 'Başlıksız makale', subtitle: date, media };
		},
	},
});
