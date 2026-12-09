import type { APIRoute } from 'astro';
import { createClient } from '@sanity/client';
import { Resend } from 'resend';

export const prerender = false;

const json = (body: Record<string, unknown>, status: number) =>
	new Response(JSON.stringify(body), {
		status,
		headers: {
			'Content-Type': 'application/json; charset=utf-8',
			'Cache-Control': 'no-store',
		},
	});

const isString = (value: FormDataEntryValue | null): value is string => typeof value === 'string';

export const POST: APIRoute = async ({ request }) => {
	const contentType = request.headers.get('content-type') ?? '';
	if (!contentType.includes('multipart/form-data') && !contentType.includes('application/x-www-form-urlencoded')) {
		return json({ error: 'Form biçimi geçersiz.' }, 415);
	}

	let form: FormData;
	try {
		form = await request.formData();
	} catch {
		return json({ error: 'Form verisi okunamadı.' }, 400);
	}

	const honeypot = form.get('website');
	if (isString(honeypot) && honeypot.trim()) {
		return json({ ok: true }, 200);
	}

	const nameValue = form.get('name');
	const phoneValue = form.get('phone');
	const emailValue = form.get('email');
	const messageValue = form.get('message');
	const consentValue = form.get('privacy-consent');
	const turnstileValue = form.get('cf-turnstile-response');

	if (!isString(nameValue) || !isString(phoneValue) || !isString(messageValue)) {
		return json({ error: 'Ad, telefon ve mesaj alanları zorunludur.' }, 400);
	}

	const name = nameValue.trim();
	const phone = phoneValue.trim();
	const email = isString(emailValue) ? emailValue.trim() : '';
	const message = messageValue.trim();
	const consent = consentValue === 'on' || consentValue === 'true';

	if (name.length < 2 || name.length > 120 || phone.length < 7 || phone.length > 40 || message.length < 10 || message.length > 5000) {
		return json({ error: 'Ad, telefon veya mesaj uzunluğu geçersiz.' }, 400);
	}
	if (!/^[+\d\s().-]+$/.test(phone) || !/[\d]{6,}/.test(phone.replace(/\D/g, ''))) {
		return json({ error: 'Geçerli bir telefon numarası girin.' }, 400);
	}
	if (email && (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
		return json({ error: 'E-posta adresi geçersiz.' }, 400);
	}
	if (!consent) {
		return json({ error: 'İletişim için KVKK aydınlatma onayı gereklidir.' }, 400);
	}

	const turnstileSecret = process.env.TURNSTILE_SECRET_KEY;
	const turnstileToken = isString(turnstileValue) ? turnstileValue : '';
	if (!turnstileSecret || !turnstileToken || turnstileToken.length > 2048) {
		return json({ error: 'Güvenlik doğrulaması tamamlanamadı.' }, 400);
	}

	const verificationData = new FormData();
	verificationData.set('secret', turnstileSecret);
	verificationData.set('response', turnstileToken);
	const remoteIp = request.headers.get('CF-Connecting-IP');
	if (remoteIp) verificationData.set('remoteip', remoteIp);

	let verification: { success?: boolean; hostname?: string };
	try {
		const verificationResponse = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
			method: 'POST',
			body: verificationData,
			signal: AbortSignal.timeout(8000),
		});
		if (!verificationResponse.ok) return json({ error: 'Güvenlik doğrulaması şu an yapılamıyor.' }, 503);
		verification = await verificationResponse.json();
	} catch {
		return json({ error: 'Güvenlik doğrulaması şu an yapılamıyor.' }, 503);
	}

	const requestHostname = new URL(request.url).hostname;
	if (!verification.success || (verification.hostname && verification.hostname !== requestHostname)) {
		return json({ error: 'Güvenlik doğrulaması başarısız oldu. Lütfen tekrar deneyin.' }, 400);
	}

	const projectId = process.env.PUBLIC_SANITY_PROJECT_ID;
	const dataset = process.env.PUBLIC_SANITY_DATASET || 'production';
	const sanityToken = process.env.SANITY_API_WRITE_TOKEN;
	const resendApiKey = process.env.RESEND_API_KEY;
	const notificationEmail = process.env.CONTACT_NOTIFICATION_EMAIL;
	const emailFrom = process.env.RESEND_FROM;
	if (!projectId || !sanityToken || !resendApiKey || !notificationEmail || !emailFrom) {
		console.error('Contact service configuration is incomplete.');
		return json({ error: 'İletişim servisi şu an kullanılamıyor.' }, 503);
	}

	const submittedAt = new Date().toISOString();
	const client = createClient({ projectId, dataset, apiVersion: '2026-03-01', useCdn: false, token: sanityToken });
	let submissionId: string;
	try {
		const submission = await client.create({
			_type: 'submission',
			name,
			phone,
			email: email || undefined,
			message,
			submittedAt,
			status: 'new',
		});
		submissionId = submission._id;
	} catch (error) {
		console.error('Sanity submission write failed:', error);
		return json({ error: 'Talebiniz kaydedilemedi. Lütfen daha sonra tekrar deneyin.' }, 502);
	}

	const resend = new Resend(resendApiKey);
	const { error: emailError } = await resend.emails.send({
		from: emailFrom,
		to: [notificationEmail],
		replyTo: email || undefined,
		subject: 'Yeni talep var',
		text: `Yeni iletişim talebi\n\nAd: ${name}\nTelefon: ${phone}\nE-posta: ${email || 'Belirtilmedi'}\n\nMesaj:\n${message}\n\nSanity belge kimliği: ${submissionId}`,
	});
	if (emailError) console.error('Contact notification email failed:', emailError);

	return json({ ok: true, notificationSent: !emailError }, 201);
};