import { defineField, defineType } from 'sanity';
import { portableTextMembers } from './portableText';

export const practiceArea = defineType({
	name: 'practiceArea',
	title: 'Çalışma alanı',
	type: 'document',
	fields: [
		defineField({ name: 'title', title: 'Başlık', type: 'string', validation: (rule) => rule.required() }),
		defineField({ name: 'shortDescription', title: 'Kısa açıklama', type: 'text', rows: 3, validation: (rule) => rule.required() }),
		defineField({ name: 'detailedDescription', title: 'Detaylı açıklama', type: 'array', of: portableTextMembers() }),
		defineField({ name: 'order', title: 'Sıra numarası', type: 'number', validation: (rule) => rule.integer().min(0) }),
	],
});

export const faq = defineType({
	name: 'faq',
	title: 'Sık sorulan soru',
	type: 'document',
	fields: [
		defineField({ name: 'question', title: 'Soru', type: 'string', validation: (rule) => rule.required() }),
		defineField({ name: 'answer', title: 'Cevap', type: 'text', rows: 4, validation: (rule) => rule.required() }),
		defineField({ name: 'order', title: 'Sıra numarası', type: 'number', validation: (rule) => rule.integer().min(0) }),
	],
});

export const submission = defineType({
	name: 'submission',
	title: 'İletişim talebi',
	type: 'document',
	fields: [
		defineField({ name: 'name', title: 'Ad soyad', type: 'string', validation: (rule) => rule.required() }),
		defineField({ name: 'phone', title: 'Telefon', type: 'string', validation: (rule) => rule.required() }),
		defineField({ name: 'email', title: 'E-posta', type: 'string' }),
		defineField({ name: 'message', title: 'Mesaj', type: 'text', validation: (rule) => rule.required() }),
		defineField({ name: 'submittedAt', title: 'Gönderilme tarihi', type: 'datetime' }),
		defineField({ name: 'status', title: 'Durum', type: 'string', initialValue: 'new' }),
	],
});
