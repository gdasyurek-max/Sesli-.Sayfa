# Sesli Sayfa

> Sayfalar Sussun, Hikâyeler Konuşsun.

Kitapları sesli dinlemeye yarayan, erişilebilirlik odaklı bir web arayüzü.
Saf HTML, CSS ve JavaScript ile yazılmıştır; kurulum veya derleme gerektirmez.

## Özellikler

- Son okunan kitaplar, ilerleme çubukları ve kütüphane kısayolu
- Yazı boyutu ayarı (A+ / A-, 12–24 px)
- Gece / gündüz teması ve yüksek kontrast (erişilebilirlik) modu
- Tarayıcının sesli okuma özelliğiyle Türkçe seslendirme (oynat, duraklat, önceki, sonraki, ses düzeyi)
- `.txt` dosyası yükleyip sesli dinleme
- Kamera erişimi isteme
- Uygulama içi arama
- Okuma istatistikleri ve animasyonlu gösterge
- Mobil uyumlu tasarım
- Ayarlar tarayıcıda (`localStorage`) saklanır

## Dosya yapısı

```
├── index.html
├── style.css
├── script.js
└── README.md
```

## Yerelde çalıştırma

`index.html` dosyasını tarayıcıda açmanız yeterlidir. Kamera özelliği için sayfanın HTTPS veya `localhost` üzerinden açılması gerekir.

## GitHub Pages ile yayınlama

1. Dosyaları yeni bir GitHub deposuna yükleyin.
2. **Settings → Pages** bölümüne gidin.
3. **Source** olarak `Deploy from a branch` seçin, dal olarak `main` ve klasör olarak `/ (root)` seçin.
4. Birkaç dakika sonra siteniz `https://kullaniciadi.github.io/depo-adi/` adresinde yayında olur.

## Notlar

- Kitap kapakları SVG ile çizilmiştir; kendi görsellerinizi kullanmak için `.cover` içindeki `<svg>` yerine `<img>` koyabilirsiniz.
- "Ayarlar" ve "Kütüphane" düğmeleri şimdilik bilgi mesajı gösterir; sayfaları hazır olduğunda bağlanabilir.

