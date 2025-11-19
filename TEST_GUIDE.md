# 🧪 Test Rehberi - Shopify Dynamic Product Configurator

## ✅ Aktif Servisler

Tüm servisler çalışıyor durumda:

| Servis | URL | Durum |
|--------|-----|-------|
| 🟢 API Test Server | http://localhost:3001 | ✅ Running |
| 🟢 Prisma Studio | http://localhost:5555 | ✅ Running |
| 🟢 Theme Block Test | http://localhost:8080/theme-block-test.html | ✅ Running |

---

## 🎯 Test Senaryoları (Adım Adım)

### **TEST 1: Fiyat Hesaplama Testi** ⏱️ 2 dk

1. **Browser'da aç:** http://localhost:3001
2. **"Price Calculator Test"** bölümünü bul
3. **Değerleri gir:**
   - Boy: `500`
   - En: `400`
   - Materyal: `ahşap` seç
4. **"Calculate Price" butonuna tıkla**

**✅ Beklenen Sonuç:**
```
✅ Price Calculated Successfully
Total Price: ₺62,050
Base Price: ₺50
Area: 200,000 mm²
Coefficient: 1
```

**🧪 Farklı senaryolar dene:**
- **Küçük**: 300×200 ahşap → ~₺6,050
- **Orta**: 800×600 metal → ~₺152
- **Büyük**: 1500×1000 cam → ~₺1,520

---

### **TEST 2: Ürün Oluşturma Testi** ⏱️ 2 dk

1. **Aynı sayfada "Product Creation Test"** bölümünü bul
2. **Önce yukarıda bir fiyat hesapla** (Test 1'deki gibi)
3. **"Create Temp Product" butonuna tıkla**

**✅ Beklenen Sonuç:**
```
✅ Product Created Successfully
Title: Çerçeve 500×400 - ahşap
Price: ₺62,050
Product ID: gid://shopify/Product/...
Expires At: [2 saat sonrası]
```

**🔍 Kontrol Et:**
- ✅ Ürün ID oluştu mu?
- ✅ Fiyat doğru mu?
- ✅ Expiry time 2 saat sonra mı?

---

### **TEST 3: Temizlik Yöneticisi Testi** ⏱️ 3 dk

1. **"Cleanup Manager Test"** bölümünü bul
2. **Sırayla şu butonlara tıkla:**

**A) Get Stats:**
```
Beklenen:
🟢 Active Products: 12
🗑️ Expired Products: 34
⏳ Pending Cleanup: 2
❌ Errors: 1
```

**B) Start Cleanup:**
```
Beklenen:
✅ Cleanup manager started successfully
```

**C) Manual Cleanup:**
```
Beklenen:
✅ Manual cleanup completed
```

**D) Stop Cleanup:**
```
Beklenen:
🛑 Cleanup manager stopped successfully
```

---

### **TEST 4: Sistem Monitoring Testi** ⏱️ 2 dk

1. **"Monitoring Test"** bölümünü bul
2. **"Get System Metrics" butonuna tıkla**

**✅ Beklenen Sonuç:**
```
📊 System Health: 🟢 Healthy
Total Events (24h): 156
Error Count: 3
Success Rate: 98.08%

🔥 Top Actions:
- info_price_calculated: 45
- info_temp_product_created: 23
- info_cart_addition_success: 18
- info_cleanup_batch_completed: 12
```

**🔍 Kontrol Et:**
- ✅ System health "healthy" mi?
- ✅ Success rate %95'in üstünde mi?
- ✅ Top actions görünüyor mu?

---

### **TEST 5: Database İnceleme** ⏱️ 3 dk

1. **Browser'da aç:** http://localhost:5555
2. **Sol menüden tablolara bak:**
   - `Session` - Kullanıcı oturumları
   - `ActivityLog` - Sistem logları
   - `TempProduct` - Geçici ürünler

**🔍 Kontrol Et:**
- ✅ Tablolar görünüyor mu?
- ✅ ActivityLog'da kayıtlar var mı?
- ✅ TempProduct tablosu oluşmuş mu?

**🧪 Deneme:**
- Bir log kaydını aç
- Detayları incele
- Filter/search özelliklerini test et

---

### **TEST 6: Theme Block (UI) Testi** ⏱️ 5 dk

1. **Browser'da aç:** http://localhost:8080/theme-block-test.html
2. **Sayfa yüklenince "Loading..." kaybolacak**
3. **Form görünecek - Manuel test:**

**A) Manuel Fiyat Hesaplama:**
- Boy: `800` gir
- En: `600` gir
- Materyal: `Metal` seç
- Otomatik fiyat hesaplanacak

**✅ Beklenen:**
```
₺152.00
Base: ₺80 | Area: 480,000mm² | Coefficient: 1.3
```

**B) Manuel Ürün Oluşturma:**
- Yukarıdaki değerler ile
- **"Sepete Ekle" butonuna tıkla**

**✅ Beklenen:**
```
✅ Ürün sepete eklendi!
(Çerçeve 800×600 - metal)
Expires: [tarih/saat]
```

**C) Test Controls:**
Sayfanın altında 3 test butonu var:

- **🟢 Test Price Calculation** → Otomatik fiyat testi
- **🟡 Test Product Creation** → Otomatik ürün oluşturma
- **🔴 Test Cart Addition** → Sepete ekleme testi

**Her birini tıklayıp sonuçları kontrol et!**

---

### **TEST 7: Error Handling Testi** ⏱️ 3 dk

**A) Geçersiz Değerler:**
1. http://localhost:3001'e git
2. Boy: `-100` (negatif)
3. En: `300`
4. Calculate Price tıkla

**✅ Beklenen:**
```
❌ Error: Dimensions must be positive
```

**B) Eksik Değerler:**
1. Boy: `500`
2. En: **boş bırak**
3. Materyal seç
4. Calculate Price tıkla

**✅ Beklenen:**
```
❌ Error: Missing required fields
```

**C) Bilinmeyen Materyal:**
Browser console'da:
```javascript
fetch('http://localhost:3001/api/calculate-price', {
  method: 'POST',
  headers: {'Content-Type': 'application/json'},
  body: JSON.stringify({boy: 500, en: 400, materyal: 'unknown'})
}).then(r => r.json()).then(console.log)
```

**✅ Beklenen:**
```
{error: "Unknown material: unknown"}
```

---

### **TEST 8: Performance Testi** ⏱️ 2 dk

**Otomatik test script çalıştır:**

1. **Yeni terminal aç**
2. **Çalıştır:**
```bash
cd /Users/edvido/Desktop/study-case
node performance-test.js
```

**✅ Beklenen Çıktı:**
```
🚀 Shopify Configurator Performance Tests

📊 Test 1: Price Calculation Performance
==================================================
✅ 300×200 ahşap: ₺6050 (15.23ms)
✅ 800×600 metal: ₺152 (12.45ms)
...
📈 Average Response Time: <50ms

📊 Test 2: Concurrent Price Calculations
==================================================
✅ 6/6 concurrent requests succeeded
⚡ Total concurrent time: 85.34ms
📊 Speedup factor: 3.5x

...
```

**🔍 Kontrol Et:**
- ✅ Ortalama response time <100ms mi?
- ✅ Concurrent requestler çalışıyor mu?
- ✅ Success rate %95+ mi?

---

## 🎯 Test Checklist

Her testi tamamladıkça işaretle:

- [ ] **Test 1:** Fiyat hesaplama çalışıyor
- [ ] **Test 2:** Ürün oluşturma başarılı
- [ ] **Test 3:** Cleanup manager çalışıyor
- [ ] **Test 4:** Monitoring metrikleri geliyor
- [ ] **Test 5:** Database erişilebilir
- [ ] **Test 6:** Theme block UI çalışıyor
- [ ] **Test 7:** Error handling doğru
- [ ] **Test 8:** Performance kabul edilebilir

---

## 🐛 Sorun Giderme

**Problem: API'ler cevap vermiyor**
```bash
# Servisi yeniden başlat
pkill -f "node test-server"
node test-server.js
```

**Problem: Prisma Studio açılmıyor**
```bash
pkill -f "prisma studio"
npx prisma studio --port 5555
```

**Problem: Theme test sayfası yüklenmiyor**
```bash
pkill -f "http.server"
python3 -m http.server 8080
```

**Tüm servisleri kontrol et:**
```bash
lsof -i :3001  # API server
lsof -i :5555  # Prisma Studio
lsof -i :8080  # HTTP server
```

---

## 📊 Test Sonuçlarını Kaydet

Her test sonrasında ekran görüntüsü al veya notlar çıkar:

1. **Başarılı testler** → Screenshot al
2. **Hatalar** → Console log'ları kopyala
3. **Performance sonuçları** → Terminal çıktısını kaydet

---

## 🚀 Hızlı Başlangıç

**Tek komutla her şeyi test et:**

```bash
# Terminal 1
node test-server.js

# Terminal 2  
npx prisma studio --port 5555

# Terminal 3
python3 -m http.server 8080

# Terminal 4
node performance-test.js
```

**Sonra browser'da açılan linkleri ziyaret et!**

---

**📝 Not:** Testler sırasında terminal loglarını takip et, isteklerin gerçek zamanlı olarak işlendiğini göreceksin!

**Good luck! 🍀**
