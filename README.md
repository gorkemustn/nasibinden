# Nasibinden: Emlak ve Vasıta İlan Uygulaması

🌐 **Canlı demo:** https://gorkemustn.github.io/nasibinden/

Emlak ve vasıta ilanlarının listelendiği bir ilan uygulaması. Önce web uygulaması olarak yazıldı, sonra **Capacitor** ile Android uygulamasına dönüştürüldü (Mobil Programlama dersi vize projesi).

📱 **APK:** [Releases](../../releases) sayfasından indirip Android telefona kurabilirsin.

![Ana sayfa](docs/01-ana-sayfa.png)

## Özellikler

- Emlak ve vasıta ilanları, detaylı filtreler
- İlan detayı, fotoğraf büyütme
- Harita üzerinde emlak ilanları
- Araç ilanında boya / değişen şeması
- Taşıt kredisi hesaplama ve araç karşılaştırma
- Online kiralama, ilan paylaşma, son gezilen ilanlar
- Web sürümünde ayrıca: tema seçimi, hızlı önizleme, arama önerileri, mobil menü

| İlan detayı | Harita | Araç detayı |
|---|---|---|
| ![](docs/05-emlak-ilan-detayi.png) | ![](docs/06-emlak-haritasi.png) | ![](docs/08-arac-ilan-detayi.png) |

## Teknolojiler

HTML · CSS · JavaScript · Capacitor · Android

## Çalıştırma

- **Web:** `www/index.html` dosyasını tarayıcıda aç.
- **Android:**
  ```bash
  npm install
  npx cap sync android
  npx cap open android
  ```
