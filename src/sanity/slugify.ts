export function slugifyTurkish(value: string) {
	return value
		.toLocaleLowerCase('tr-TR')
		.replaceAll('ç', 'c')
		.replaceAll('ğ', 'g')
		.replaceAll('ı', 'i')
		.replaceAll('ö', 'o')
		.replaceAll('ş', 's')
		.replaceAll('ü', 'u')
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '')
		.slice(0, 96);
}
