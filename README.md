# Av. Suzan Öztürk

Astro tabanlı hukuk sitesi ve Sanity içerik yönetim sistemi. Yayınlanmış profil, iletişim bilgileri ve makaleler build sırasında Sanity'den okunur; Studio `/admin` adresinde açılır. Sayfalar statik üretilir, mevcut iletişim API'si Vercel Function olarak kalır.

## Yerel kurulum

```sh
npm install
cp .env.example .env
npm run dev
```

`.env` içindeki `PUBLIC_SANITY_PROJECT_ID` değerini Sanity proje kimliğinizle değiştirin. `PUBLIC_SANITY_DATASET` değeri `production` olmalıdır. Sanity Studio'yu `http://localhost:4321/admin` adresinde açın.

Sanity projesindeki **API > CORS origins** bölümüne `http://localhost:4321` adresini **Allow credentials** açık olacak şekilde ekleyin. Canlı Studio için ayrıca canlı site origin'ini ekleyin.

## İçerik yönetimi

`/admin` menüsündeki **İletişim Bilgileri**, **Profilim** ve **Makaleler** bölümlerinden içerikleri düzenleyin. Profil ve iletişim bilgileri tekil belgelerdir. Türkçe Studio çevirisi `@sanity/locale-tr-tr` topluluk paketiyle sağlanır; bazı arayüz çevirileri kusurlu olabilir.

İlk kurulumda Studio'da iletişim belgesini oluşturup telefon, WhatsApp, e-posta ve adres alanlarını doldurun. WhatsApp numarası `905321234567` biçiminde, başında `+` olmadan girilmelidir. Profil portresi isteğe bağlıdır ve Hakkımda bölümünde gösterilmez. Makaleler başlık, özet, kategori, yayın tarihi ve görselli zengin metin içeriğini destekler.

## Mevcut içerikleri Sanity'ye aktarma

1. `sanity.io/manage` üzerinden doğru projeyi açın.
2. **API > Tokens > Add API token** bölümünde **Editor** yetkili bir token oluşturun.
3. Token'ı `.env` içindeki `SANITY_WRITE_TOKEN` alanına ekleyin. Bu token yalnızca aktarım scriptinde kullanılır; Vercel'e eklemeyin.
4. Proje kimliğinin ve `production` dataset'inin `.env` içinde doğru olduğundan emin olun.
5. Şunu çalıştırın:

   ```sh
   npm run sanity:import
   ```

Script mevcut profil metnini ve `src/content/blog/**/*.md` makalelerini aktarır. Markdown içindeki yerel ve HTTPS görseller Sanity'ye yüklenir. Bu repoda şu anda `src/content/blog` klasörü veya gerçek telefon, WhatsApp, e-posta ve adres değerleri bulunmadığından script bu iletişim belgesini atlar; gerekli belgeyi Studio'da oluşturun.

## Vercel ortam değişkenleri

Vercel Project Settings > Environment Variables bölümünde:

- `PUBLIC_SANITY_PROJECT_ID`
- `PUBLIC_SANITY_DATASET` (`production`)

Mevcut iletişim formu/API'sini etkinleştirmek için ayrıca ilgili gizli değerleri ekleyin:

- `SANITY_API_WRITE_TOKEN`
- `TURNSTILE_SECRET_KEY`
- `PUBLIC_TURNSTILE_SITE_KEY`
- `RESEND_API_KEY`
- `CONTACT_NOTIFICATION_EMAIL`
- `RESEND_FROM`

`SANITY_WRITE_TOKEN` yalnızca yerel aktarım scripti içindir. `SANITY_API_WRITE_TOKEN` ise mevcut sunucu tarafı iletişim endpoint'inde kullanılır; hiçbir token'ı `PUBLIC_` önekiyle tanımlamayın.

## Sanity yayınından sonra Vercel'i yeniden oluşturma

1. Vercel projesinde **Settings > Git > Deploy Hooks** bölümünden bir hook oluşturun; branch olarak canlıda kullanılan branch'i seçin ve URL'yi kopyalayın.
2. Sanity'de **API > Webhooks > Create webhook** bölümünü açın.
3. Vercel Deploy Hook URL'sini hedef olarak girin, dataset'i `production` seçin.
4. **Create**, **Update** ve **Delete** olaylarını seçin; filtre olarak `_type in ["siteSettings", "profile", "post"]` kullanın.
5. Webhook'u kaydedin. URL'yi gizli tutun; kod deposuna veya `.env.example` dosyasına eklemeyin.

İçerik değişiklikleri Sanity'de **Publish** edildikten sonra Vercel build'i tetiklenir; site build tamamlanınca güncellenir.

## Sanity erişimi ve canlı CORS

Canlı site domain'ini Sanity **API > CORS origins** listesine `https://ornekalanadiniz.com` biçiminde ekleyin ve **Allow credentials** seçeneğini açın. `www` ve kök domain ayrı kullanılıyorsa ikisini de ekleyin.

Bir ekip arkadaşını davet etmek için `sanity.io/manage` > proje > **Members** > **Invite member** bölümünde e-posta adresini girip içerik düzenlemesi için **Editor** rolünü seçin. Token paylaşmak yerine her kullanıcıyı kendi hesabıyla davet edin.

## Build

```sh
npm run build
npm run preview
```
