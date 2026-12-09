import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { trTRLocale } from '@sanity/locale-tr-tr';
import { schemaTypes } from './src/sanity/schemaTypes/index';

const configuredProjectId = import.meta.env.PUBLIC_SANITY_PROJECT_ID?.trim() ?? '';
const projectId = /^[a-z0-9]{8}$/.test(configuredProjectId) ? configuredProjectId : 'a1b2c3d4';
const dataset = import.meta.env.PUBLIC_SANITY_DATASET || 'production';

export default defineConfig({
	name: 'suzan-ozturk-hukuk',
	title: 'Suzan Öztürk – Yönetim Paneli',
	projectId,
	dataset,
	plugins: [
		trTRLocale(),
		structureTool({
			structure: (S) =>
				S.list()
					.title('İçerik')
					.items([
						S.listItem()
							.title('İletişim Bilgileri')
							.id('siteSettings')
							.child(
								S.document()
									.schemaType('siteSettings')
									.documentId('siteSettings')
									.title('İletişim Bilgileri'),
							),
						S.listItem()
							.title('Profilim')
							.id('profile')
							.child(
								S.document()
									.schemaType('profile')
									.documentId('profile')
									.title('Profilim'),
							),
						S.documentTypeListItem('post').title('Makaleler'),
					]),
		}),
	],
	document: {
		actions: (previous, context) =>
			context.schemaType === 'siteSettings' || context.schemaType === 'profile'
				? previous.filter((action) => action.action !== 'delete' && action.action !== 'duplicate')
				: previous,
	},
	schema: {
		types: schemaTypes,
	},
});