# Av. Suzan Öztürk

Astro tabanlı kişisel hukuk sitesi. Sanity Studio `/admin` adresinde gömülüdür; iletişim API'si Vercel Function olarak çalışır.

## Yerel geliştirme

```sh
npm install
cp .env.example .env
npm run dev
```

`.env` içindeki placeholder değerleri gerçek proje ayarlarıyla değiştirin. `.env` Git'e eklenmez.

## Sanity Studio

Sanity projesi oluşturup `PUBLIC_SANITY_PROJECT_ID` ve `PUBLIC_SANITY_DATASET` değerlerini ayarlayın. Sanity yönetim panelinde yerel adresi (`http://localhost:4321`) ve canlı domain'i API CORS origins listesine ekleyin. Studio'yu `/admin` adresinden açın.

## İletişim endpoint'i

`/api/contact` yalnızca sunucuda çalışır. İletişim formunu etkinleştirmek için `.env` ve Vercel Project Settings > Environment Variables alanlarında `.env.example` içindeki değişkenleri tanımlayın. `SANITY_API_WRITE_TOKEN`, `TURNSTILE_SECRET_KEY` ve `RESEND_API_KEY` gizli kalmalıdır; bunları `PUBLIC_` önekiyle tanımlamayın veya Git'e göndermeyin. Resend için doğrulanmış gönderici domain'i kullanın. Turnstile widget'ında `PUBLIC_TURNSTILE_SITE_KEY` değerini kullanın.

## Build

```sh
npm run build
npm run preview
```

Site ve Sanity Studio statik üretilir; `/api/contact` Vercel serverless function olarak paketlenir.