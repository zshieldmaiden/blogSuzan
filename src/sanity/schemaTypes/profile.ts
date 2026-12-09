import { defineField, defineType } from 'sanity';
import { portableTextMembers } from './portableText';

export const profile = defineType({
	name: 'profile',
	title: 'Profilim',
	type: 'document',
	fields: [
		defineField({
			name: 'adSoyad',
			title: 'Ad soyad',
			type: 'string',
			validation: (rule) => rule.required(),
		}),
		defineField({
			name: 'unvan',
			title: 'Unvan',
			type: 'string',
			description: 'Örnek: Ceza Avukatı',
		}),
		defineField({
			name: 'kisaTanitim',
			title: 'Kısa tanıtım',
			type: 'text',
			rows: 3,
			validation: (rule) => rule.max(200).error('Kısa tanıtım en fazla 200 karakter olabilir.'),
		}),
		defineField({
			name: 'hakkimda',
			title: 'Hakkımda',
			type: 'array',
			of: portableTextMembers(),
		}),
		defineField({
			name: 'portre',
			title: 'Portre fotoğrafı',
			type: 'image',
			options: { hotspot: true },
			fields: [
				defineField({
					name: 'alt',
					title: 'Alternatif metin',
					type: 'string',
					validation: (rule) => rule.required().error('Portre için alternatif metin girin.'),
				}),
			],
		}),
		defineField({ name: 'baro', title: 'Baro', type: 'string', description: 'Örnek: İstanbul Barosu' }),
		defineField({ name: 'sicilNo', title: 'Sicil numarası', type: 'string' }),
	],
});
