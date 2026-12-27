# Oyun Specifikasyon Belgesi

Bu belge, 3D acıon sandokiz oyunünün tam taslak belgesini içerir. Oyun, modern suç sandokiz oyunlarıyla uyumlu olacak şekilde tasarlanmıştır, ancak herhangi bir mevcut oyunun isimleri, karakterleri, haritalar veya varlıkları kullanmaz.

## ENVİRONMENT (Çalışma Ortamı)
- Ubuport içermodisede ARM64 (bu terminal)
- Sınırlı RAM
- GUI yok
- Node.js (v24 mevcut)
- JDK 17 (sistemde kurulu)
- Kapacitor Android derlemeleri CI üzerinden, telefon üzerinde Gradle çalıştırılmayacak
- `gh` GitHub CLI'yi kullanıyorum (oturum açmış)

## STACK
- Three.js (3D motor)
- @dimforge/rapier3d-compat (fizik motoru)
- Vite (derleyici/bundler)
- Capacitor (APK paketleme)
- Sadece JavaScript modülleri

## APK VE DAĞITIM
- GitHub repo (PRIVATE) ve GitHub Actions CI
- Debug imzası: repo içinde tek fixed debug keystore, yeni versiyonlar üzerine yazılır
- Tam ekran manzara, tam ekran, bütün varlıklar bundle'lı, çevrimdışı çalışır
- Native hoparlık, kendi app ikonu
- Test sadece APK yükleyerek yapılır — tarayıcı ya da dev server açılmaz

## PERFORMANS BÜJETİ (Orta Aralık Android)
- 30+ FPS
- 150 attract çizim çağrısı (draw call) altı
- Pixel oranı max 1.5
- Chunk streaming, InstancedMesh, LOD, frustum culling, object pooling
- Tek gölge düşen güneş, 1024 gölge haritası, oyuncuyle takip
- Blob shadows for distant NPCs
- Fizik ve tam AI sadece oyuncu yakınındakilerde: max 30 aktif NPC
- Düş / Orta / Yüksek kalite menü ve FPS sayacı

## FAKTÖRLER (FEATURES)
### Kontroller
- Sanallaşma joystick, kamera çekme, saldırı, ateş, hedefle, zipla, koş, araç içine gir butonları
- Üçüncü kişikamera çarpışma desteği

### Dünya
- Yolları, binaları, props ve küçük detaylar içeren şehir
- Gün/geçgeç (day/night) döngüsü

### Hava Durumu
- Güneşli, bulutlu, yağmurlu, fırtına, sis
- Smooth geçişler, yollarda öfkelenme, pozlar, yıldız, rüzgar
- Hava durumu sürtünme ve görüşü etkiler

### Animasyon
- Blend idle/walk/run/jump/punch/aim/hit/fall/get-up

### Savaç Kaba Olmalı (Melee)
- Combolar, blok, dodge, hit-stop, kamera sarsımı, baş hızları, stagger, knockback, katmanlı etk sesleri, titreşim

### Silahlar
- Oyuncu pist, SMG, kale, rütbe, kama, bıçak
- Rückel, anlatım, mermi, muzzle flash, impacts

### Zarar Bölgeleri (Hit Zones)
- Baş, torso, her eli, her bacak
- Bacak çarpması = erip bent yürüyüş
- Eli çarpma = zayıf hedef ya da silah düşürme
- Tors çarpması = yarayı tutuyor, yavaşlama
- Ağır hasar = ragdoll çarpımı, sürünme, ağrı sesleri
- Dismanapsiyon yok. Tüm NPC'lar yetişkinler.

### Araçlar
- Suspensiyon, ağırlık, kayma, çarpma hasarı, trafik AI'si

### NPC'lar
- Günlük rutınlar, tepki (kaç, polis çağrısı, çekim, dövme)
- Bazı agresif
- Zaman ve hava koşullarına, anlık olaya dayanılıp birbiriyle konuştuğu Türkçe dialog

### Polis ve İstenen Sistemi
- Suç sadece tanık ya da polis ofisyör görür veya duysa geçer. Tanık yoksa isteme seviyesi artmaz.
- Tanıklar rapor etmeden önce zaman harcıyor; oyuncu durdurabilir veya korkutabilir.
- Polis ayri ayri kanı toplar: yüz, giyim, araç, silah. Her biri için icon gösterilir.
- 5 yıldız. Açık = bildirildi, tanım yok. Katı = tanınmış. Gölge = son bilinen alanda arıyor.
- Gişe değiştirme, araç değiştirme, silah gizleme, görüş çizgisini kesme kaçınma.
- Polis AI: patrol, search, chase, roadblocks, escalation

## FAZLAR (PHASES)
0: project setup, GitHub repo, CI ve döndürülebilir 3D test sahnesi çalışan APK olarak
1: oyuncu, kamera, dokunmatik kontroller
2: şehir chunk'ları, gün/geçgeç, gölgeler
3: hava durumu
4: Savaç ve hasar tepkileri
5: Silahlar, zarar bölgeleri, ragdoll
6: Araçlar ve trafik
7: NPC AI ve dialog
8: Tanıklar, polis, isteme sistemi
9: Finalleştirmeler, ses, optimizasyon

## KURALLAR
- Bir faz aynı anda. Oyun her aşamada oynanabilir olmalı.
- Küçük dosyalar (300 altı satır), bir sistem bir modül.
- Her aşamada: web build'ı çalıştır, hataları düzelte, git commit, push, gh Actions yeğeni yeşil olana kadar izle, PROGRESS.md'yi güncelle. Ardından doğrudan APK indirme linkini ver, Türkçe ile neytestireceğini söyle, DUR ve "devam" bekle.
- Her zaman söylemelisin: eğer test edemedin, çalışmayan şey varsa. Doğrulayamazsam onu da belirt.