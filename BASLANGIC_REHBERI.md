# 🚀 Shopify App Başlangıç Rehberi

## Durum: Test server çalışıyor, Shopify'a bağlamak için aşağıdaki adımları izle

---

## 1️⃣ ADIM: ngrok Tunnel Başlat

Terminal 1'de:
```bash
cd /Users/edvido/Desktop/study-case-umut
ngrok http 3000
```

**Çıktıdan `https://` ile başlayan URL'i kopyala!**
Örnek: `https://1234-abcd-5678.ngrok.io`

---

## 2️⃣ ADIM: Remix Dev Server Başlat

Terminal 2'de:
```bash
cd /Users/edvido/Desktop/study-case-umut
npm run dev:local
```

Bu komut Remix'i port 3000'de başlatır (ngrok ile tunnel edilecek).

---

## 3️⃣ ADIM: Shopify App Config Güncelle

`shopify.app.toml` dosyasını aç ve ngrok URL'ini ekle:

```toml
[build]
automatically_update_urls_on_dev = true

# ngrok URL'ini buraya ekle
dev_store_url = "https://SENIN-NGROK-URL.ngrok.io"
```

---

## 4️⃣ ADIM: Shopify Partners Dashboard

1. **https://partners.shopify.com** adresine git
2. **Apps** → **umut-case** seçeneğine tıkla
3. **Configuration** sekmesine git
4. **App URL** kısmına ngrok URL'ini yapıştır:
   ```
   https://SENIN-NGROK-URL.ngrok.io
   ```
5. **Save** butonuna tıkla

---

## 5️⃣ ADIM: Development Store'a Yükle

1. Partners'da **Test your app** butonuna tıkla
2. **umut-store-4106.myshopify.com** seçeneğini seç
3. **Install app** butonuna tıkla
4. İzinleri onayla

---

## 6️⃣ ADIM: Theme'ye App Block Ekle

1. Shopify Admin'e git: `https://umut-store-4106.myshopify.com/admin`
2. **Online Store** → **Themes** → **Customize**
3. Herhangi bir **Product sayfasına** git
4. Sol panelden **Add block** → **Apps** → **Product Configurator**
5. Bloğu istediğin yere sürükle
6. **Save** butonuna tıkla

---

## 🧪 TEST ETME

### API Test (Hemen yapabilirsin):
```bash
# Fiyat hesaplama test
curl -X POST http://localhost:3001/api/calculate-price \
  -H "Content-Type: application/json" \
  -d '{"boy": 500, "en": 400, "materyal": "ahşap"}'

# Health check
curl http://localhost:3001/api/health
```

### Store Test (Theme'ye ekledikten sonra):
1. Shopify store'da bir ürün sayfasına git
2. Configurator formu görünmeli
3. Boy, En, Materyal seç
4. Fiyat hesaplanacak
5. "Sepete Ekle" butonuna tıkla
6. Sepete özel properties ile eklenecek

---

## 🔧 SORUN GİDERME

### ngrok çalışmıyor:
```bash
# ngrok'u kontrol et
ngrok version

# Yoksa kur:
brew install ngrok
```

### Port 3000 kullanımda:
```bash
# Çalışan servisleri kontrol et
lsof -ti:3000 | xargs kill -9

# Sonra tekrar başlat
npm run dev:local
```

### Build hatası:
```bash
# Dependencies'leri güncelle
npm install

# Prisma'yı yeniden oluştur
npx prisma generate

# Build yap
npm run build
```

---

## 📊 HANGİ KOMUTLAR NEREDE ÇALIŞIYOR

**Terminal 1 (ngrok):**
```bash
ngrok http 3000
# Çıktıda https URL'i al
```

**Terminal 2 (Remix server):**
```bash
npm run dev:local
# Port 3000'de çalışıyor
```

**Terminal 3 (Test server - opsiyonel):**
```bash
node test-server.js
# Port 3001'de mock API'ler
```

---

## ✅ KONTROL LİSTESİ

- [ ] ngrok çalışıyor (Terminal 1)
- [ ] Remix server çalışıyor (Terminal 2)
- [ ] ngrok URL'i kopyalandı
- [ ] Shopify Partners'da URL güncellendi
- [ ] App store'a yüklendi
- [ ] Theme'ye app block eklendi
- [ ] Ürün sayfasında configurator görünüyor
- [ ] Fiyat hesaplaması çalışıyor
- [ ] Sepete ekleme çalışıyor

---

## 🎯 SONUÇ

Tüm adımlar tamamlandığında:
- Ürün sayfasında custom configurator görünecek
- Default varyant seçici gizlenecek
- Boy/En/Materyal seçimi yapılacak
- Dinamik fiyat hesaplanacak
- Sepete özel properties ile eklenecek

**Herhangi bir sorun olursa log'ları kontrol et:**
```bash
# Terminal 2'de Remix server log'ları
# Terminal 3'te test server log'ları
```

---

## 📞 YARDIM

Hata alırsan:
1. Terminal log'larını kontrol et
2. Browser console'u aç (F12)
3. Network tab'ında API çağrılarını incele
4. `BASLANGIC_REHBERI.md` dosyasını tekrar oku

**Başarılar! 🚀**
