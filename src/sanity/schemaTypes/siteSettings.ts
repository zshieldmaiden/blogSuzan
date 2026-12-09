import { defineField, defineType } from 'sanity';

export const siteSettings = defineType({
	name: 'siteSettings',
	title: 'İletişim Bilgileri',
	type: 'document',
	fields: [
		defineField({
			name: 'telefon',
			title: 'Telefon',
			type: 'string',
			description: 'Örnek: 0532 123 45 67',
			validation: (rule) => rule.required(),
		}),
		defineField({
			name: 'whatsapp',
			title: 'WhatsApp',
			type: 'string',
			description: 'Başında + veya 0 olmadan yazın. Örnek: 905321234567',
			validation: (rule) =>
				rule.required().regex(/^90\d{10}$/).error('WhatsApp numarası 90 ile başlamalı ve toplam 12 rakam olmalıdır.'),
		}),
		defineField({
			name: 'eposta',
			title: 'E-posta',
			type: 'string',
			validation: (rule) =>
				rule.required().regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/).error('Geçerli bir e-posta adresi girin.'),
		}),
		defineField({
			name: 'adres',
			title: 'Adres',
			type: 'text',
			validation: (rule) => rule.required(),
		}),
		defineField({
			name: 'haritaLinki',
			title: 'Harita bağlantısı',
			type: 'url',
			description: "Google Maps'te ofisinizi bulup 'Paylaş' bölümünden kopyaladığınız link",
		}),
		defineField({
			name: 'calismaSaatleri',
			title: 'Çalışma saatleri',
			type: 'string',
			description: 'Örnek: Hafta içi 09:00 – 18:00',
		}),
	],
});
