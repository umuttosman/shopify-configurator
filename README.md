# Shopify Dynamic Product Configurator

Bu proje, Shopify mağazalarında dinamik ürün konfigürasyonu sağlayan bir Remix uygulamasıdır.

## 🎯 Özellikler

- **Dinamik Ürün Konfigürasyonu**: Boy, En ve Materyal seçimleri
- **Gerçek Zamanlı Fiyat Hesaplama**: Anlık fiyat güncellemeleri
- **Geçici Ürün Sistemi**: 2 saat sonra otomatik silinen ürünler
- **Tema Entegrasyonu**: App block ile tema entegrasyonu
- **Mobil Uyumlu**: Responsive tasarım

## 🏗️ Teknik Yapı

```
├── app/                    # Remix app dosyaları
│   ├── routes/            # API routes
│   │   ├── _index.tsx     # Ana sayfa
│   │   ├── api.calculate-price.tsx  # Fiyat hesaplama
│   │   └── api.create-temp-product.tsx  # Geçici ürün oluşturma
│   └── shopify.server.ts  # Shopify konfigürasyonu
├── extensions/            # Shopify theme extensions
│   └── product-configurator/
│       └── blocks/
│           └── configurator.liquid  # Theme app block
└── prisma/               # Database schema
```

## 🚀 Kurulum

### 1. Shopify Partner Hesabı
- [partners.shopify.com](https://partners.shopify.com) adresinden hesap oluşturun
- Development store oluşturun

### 2. Uygulama Kurulumu
```bash
# Dependencies install
npm install

# Shopify CLI ile app'i başlat
npm run dev

# Veya manuel olarak
shopify app dev
```

### 3. Konfigürasyon
`shopify.app.toml` dosyasında:
- `client_id` değerini güncelleyin
- `dev_store_url` değerini güncelleyin

## 📊 Fiyatlama Sistemi

### Katsayı Tablosu
```javascript
const PRICING_MATRIX = {
  sizeCoefficients: {
    "0-500": { "0-300": 1.0, "301-600": 1.2, "601-1000": 1.5 },
    "501-1000": { "0-300": 1.3, "301-600": 1.6, "601-1000": 2.0 },
    "1001-2000": { "0-300": 1.8, "301-600": 2.2, "601-1000": 2.8 }
  },
  materialPrices: {
    "ahşap": { basePrice: 50, perUnitMultiplier: 0.1 },
    "metal": { basePrice: 80, perUnitMultiplier: 0.15 },
    "plastik": { basePrice: 30, perUnitMultiplier: 0.08 },
    "cam": { basePrice: 120, perUnitMultiplier: 0.2 }
  }
}
```

### Fiyat Formülü
```
Toplam Fiyat = Materyal Base Fiyat + (Boy × En × Katsayı × Materyal Multiplier)
```

## 🔧 API Endpoints

### POST /api/calculate-price
Girilen konfigürasyona göre fiyat hesaplar.

**Request:**
```json
{
  "boy": 400,
  "en": 300,
  "materyal": "ahşap"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "basePrice": 50,
    "sizeMultiplier": 1.0,
    "materialCost": 12,
    "totalPrice": 62,
    "breakdown": {
      "area": 120000,
      "coefficient": 1.0,
      "materialPrice": 50
    }
  }
}
```

### POST /api/create-temp-product
Geçici ürün oluşturur ve sepete ekleme için hazırlar.

## 🎨 Theme App Block Kullanımı

1. **Theme Editor'da:**
   - "App blocks" bölümüne gidin
   - "Product Configurator" bloğunu ekleyin
   - Ürün sayfası şablonuna yerleştirin

2. **Ürün Ayarları:**
   - Ürün type'ını "configurable" yapın
   - Veya "configurable" tag'ini ekleyin

## 🕐 Otomatik Temizlik Sistemi

- Geçici ürünler 2 saat sonra otomatik silinir
- Background job sistemi ile sürekli kontrol
- Günlük temizlik taraması
- Sipariş verilen ürünler güvenli şekilde silinir

## 🛡️ Hata Yönetimi

- API rate limiting kontrolü
- Network failure retry mekanizması
- Kullanıcı dostu hata mesajları
- Validation ve sanitization

## 📱 Mobil Optimizasyon

- Responsive form tasarımı
- Touch-friendly input alanları
- Sticky price display
- Optimized performance

## 🚦 Production'a Çıkış

1. **App Review:**
   ```bash
   shopify app deploy
   ```

2. **Store Installation:**
   - Partner dashboard'dan app'i publish edin
   - Mağazaya kurun ve konfigüre edin

3. **Theme Setup:**
   - App block'u tema şablonuna ekleyin
   - Ürünleri uygun şekilde etiketleyin

## 🔍 İzleme ve Analitik

- Konfigürasyon oluşturma sayıları
- Ortalama fiyat verileri
- Popüler boyut aralıkları
- Materyal dağılımı
- Conversion rate analizi

## 🐛 Sorun Giderme

### Yaygın Sorunlar:
1. **App görünmüyor:** Theme block eklemeyi unutmuş olabilirsiniz
2. **Fiyat hesaplanmıyor:** API endpoint'lerin erişilebilir olduğunu kontrol edin
3. **Sepete eklenmiyor:** Shopify permissions'ları kontrol edin

### Debug:
```bash
# Logs için
npm run dev

# Production logs için  
shopify app logs
```

## 📝 Lisans

MIT License - Kendi projenizde kullanabilirsiniz.

## 🤝 Katkıda Bulunma

1. Fork edin
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Commit edin (`git commit -m 'Add amazing feature'`)
4. Push edin (`git push origin feature/amazing-feature`)
5. Pull Request oluşturun

---

💡 **Not:** Bu proje bir proof-of-concept'tir. Production kullanımı için ek güvenlik ve optimizasyonlar gerekebilir.