import { defineArrayMember, defineField } from 'sanity';

export const portableTextMembers = () => [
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
				validation: (rule) => rule.required().error('Görsel için alternatif metin girin.'),
			}),
		],
	}),
];
