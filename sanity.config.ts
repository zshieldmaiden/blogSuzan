import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { schemaTypes } from './src/sanity/schemaTypes';

const projectId = import.meta.env.PUBLIC_SANITY_PROJECT_ID || 'a1b2c3d4';
const dataset = import.meta.env.PUBLIC_SANITY_DATASET || 'production';

export default defineConfig({
	name: 'suzan-ozturk-hukuk',
	title: 'Av. Suzan Öztürk',
	projectId,
	dataset,
	plugins: [
		structureTool({
			structure: (S) =>
				S.list()
					.title('İçerik')
					.items([
						S.listItem()
							.title('Profil')
							.id('profile')
							.child(
								S.document()
									.schemaType('profile')
									.documentId('profile')
									.title('Profil'),
							),
						S.divider(),
						S.documentTypeListItem('practiceArea').title('Çalışma alanları'),
						S.documentTypeListItem('post').title('Makaleler'),
						S.documentTypeListItem('faq').title('Sık sorulanlar'),
					]),
		}),
	],
	schema: {
		types: schemaTypes,
	},
});