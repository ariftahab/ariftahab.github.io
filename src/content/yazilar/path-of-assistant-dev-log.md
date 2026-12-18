---
title: "Path of Assistant dev log: ilk açık kaynak projemin ilk haftası"
subtitle: 13 Aralık'ta ilk commit, 18 Aralık'ta 1.4.1. Arada ne yaptım, neyi neden öyle yaptım ve yayından sonra ne oldu.
date: 2026-12-18
proje: poe2-assistant
---

Path of Exile 2 oynarken sürekli üç sekme arasında gidip geliyordum: wiki, Path of Building ve trade sitesi. Yerde bir yay görüyorum, kopyalıyorum, PoB'ye yapıştırıyorum, DPS'e bakıyorum, sonra fiyatını trade'de arıyorum. ChatGPT'ye sorunca da ya oyunu bilmiyor ya da sayıları uyduruyor. Bunları tek yerde toplayan bir araç yazmaya karar verdim. Adı Path of Assistant oldu.

Bu yazı ilk haftanın kaydı. Ne yaptım, neyi neden öyle tasarladım ve yayından sonra ne oldu.

## İlk karar: hiçbir hesabı modele bırakmamak

Projenin en baştaki kuralı buydu. LLM'ler oyun mekaniklerini anlatmakta fena değil ama sayılarda güvenilmez. DPS'i yanlış toplar, olmayan bir pasif düğümü uydurur, eski yamanın değerlerini kullanır. Oyuncuya yanlış bir rakam göstermek hiç cevap vermemekten daha kötü.

O yüzden sayı üreten her şey deterministik kod:

- **Pasif ağaç:** 5.422 düğümlük ağacın tamamı bir graf olarak tutuluyor. İki düğüm arasındaki en kısa yolu BFS ile bulup puan maliyetini ve yol boyunca toplanan statları çıkarıyor.
- **Item parse:** Oyunda Ctrl+C ile kopyalanan metinden fiziksel, elemental ve toplam DPS ile dirençleri hesaplıyor.
- **Wiki:** `poe2wiki.net`'in Cargo API'sinden yapılandırılmış veri çekiyor.

Model bu araçları tool olarak çağırıyor ve sadece hazır sonuçları yorumluyor. Aynı araçlar bir MCP server üzerinden de açık, yani başka bir AI istemcisinden de kullanılabiliyorlar.

## API anahtarı yok

İkinci kural: kimse para ödemek zorunda kalmasın. Uygulama kendi API anahtarını istemiyor, kullanıcının bilgisayarında zaten kurulu olan CLI'ı çalıştırıyor. İlk eklediğimde Antigravity, Gemini, Codex ve Claude vardı, ertesi gün sayı ona çıktı. Bir CLI'ın kotası dolunca otomatik olarak ikinci bir CLI'a geçiyor.

## Oyun içi overlay

En çok uğraştığım ve en çok kullandığım kısım bu oldu.

![Oyun içi overlay: Türkçe istemcide kopyalanan bir yayın DPS karşılaştırması](/img/poe2-assistant/overlay.jpg)

Oyunda bir item'ı Ctrl+C ile kopyalıyorsun, ekranın sağında karakterinin DPS'inin nasıl değişeceği çıkıyor. Alt+Tab yok. Bunun için kendi DPS formülümü yazmak yerine Path of Building 2'nin kendi Lua motorunu kullandım. Kullanıcının bilgisayarındaki PoB2'yi headless olarak açık tutan bir Python worker süreci var. Build bir kez yükleniyor, item o slota takılıyor ve PoB'nin hesapladığı sonuç geri dönüyor. Motor zaten açık olduğu için bir karşılaştırma birkaç milisaniye sürüyor.

Burada ilk sorun Türkçe istemci oldu. PoB item'ları sadece İngilizce kalıplarla okuyor, Türkçe kopyalanan bir item ona hiçbir şey ifade etmiyor. Çeviriyi modele yaptırmak yerine oyunun kendi metin tablosunu kullandım: Türkçe satırı oyun verisindeki karşılığıyla eşleştirip İngilizcesini çıkarıyor. Tabloda olmayan bir satır kalırsa o zaman CLI'a gidiyor. Ama çeviri yine de deterministik kontrollerden geçmek zorunda: orijinaldeki her sayı çeviride aynı sayıda geçmeli ve silahın base type'ı item'ın kendi gösterdiği hasarı tutmalı. Tutmazsa sessizce kullanılmıyor, kullanıcıya söyleniyor.

## Trade ve rate limit

Son eklediğim özellik canlı fiyat kontrolü. "rare ring, 60+ life, 30% fire res, under 5 ex" yazıyorsun, bütün filtreleri ayarlanmış bir trade linki ve en ucuz yaklaşık 20 ilandan bir fiyat geliyor.

Buradaki risk GGG'nin rate limit'i. Limiti aşan IP bir süre trade sitesinden engelleniyor ve bu, kullanıcının tarayıcıdan yaptığı aramaları da etkiliyor. O yüzden istek kuyruğa alınmıyor ya da beklenmiyor. Göndermeden önce hem kendi son isteklerime hem de GGG'nin header'larda bildirdiği IP durumuna bakıyorum. Her kuralda en az bir isteklik pay kalmayacaksa hiçbir şey göndermiyor ve "N saniye sonra tekrar dene" diyor. Aynı mantıkla, bir filtre trade sitesindeki bir stat ile eşleşmezse eksik filtreyle yanlış bir fiyat göstermek yerine fiyat kontrolünü reddediyor.

## Gün gün

- **13 Aralık:** İlk commit. FastAPI backend, Next.js arayüz, pasif ağaç ve wiki araçları.
- **14 Aralık:** Kullanıcının seçtiği CLI ile çalışma, proje sitesi ve geri bildirim formu.
- **15 Aralık:** Türkçe item desteği, 10 CLI ve MCP server.
- **16 Aralık:** Sohbete ekran görüntüsü yapıştırma.
- **17 Aralık:** Tanıtım videosu, oyun içi overlay, PoB2 motoruyla gerçek karakter DPS'i ve trade linkleri.
- **18 Aralık:** Canlı fiyat kontrolü, 1.4.1.

Altı günde 87 commit ve 9 sürüm.

## Yayından sonra

Projeyi X'te paylaştım ve beklemediğim bir ilgi gördü. Paylaşımlar 3 günde 180 binden fazla görüntülendi ve 2.700'den fazla etkileşim aldı. Benim için en anlamlı rakam kaydetme sayısı oldu: 1.500'den fazla, yani beğeniden bile fazla. İnsanlar gönderiyi sonra kurup kullanmak için kaydetmiş.

GitHub'da 50 star ve 6 fork geldi. Ama asıl beni şaşırtan, üç farklı kişinin projeye kod göndermesi oldu. Yedi PR birleştirdim. Bunların arasında PoB2 import'unda bir SSRF açığını ve bir decompression-bomb riskini kapatan bir güvenlik düzeltmesi, uzun sohbetlerde arayüzün kasmasını çözen bir düzeltme ve trade linklerini oluşturan özelliğin ilk hali vardı. Başka birinin senin projene vakit ayırıp düzeltme göndermesi garip ve çok güzel bir his.

## Öğrendiklerim

- **Modelin işi yorumlamak, hesaplamak değil.** Sayıları koda bıraktığım her yerde cevapların kalitesi bir anda arttı. Modelin uydurabileceği alanı daralttıkça daha güvenilir oldu.
- **Emin değilsen reddet.** Rate limit'e yaklaşan bir istek, eşleşmeyen bir filtre, doğrulanamayan bir çeviri... Hepsinde yanlış bir şey göstermek yerine "bunu yapamıyorum" demek kullanıcının güvenini koruyor.
- **Video her şeyi anlatıyor.** Kendi hesabımdaki görüntülenmelerin %97'si videolu üç paylaşımdan geldi. Sadece yazı ya da ekran görüntüsü olan paylaşımlar birkaç yüz, en fazla birkaç bin kişiye ulaştı.

Projeye [GitHub'dan](https://github.com/ariftahab/path-of-assistant) ya da [proje sitesinden](https://pathofassistant.ariftahab.dev) bakabilirsin. PoE 2 oynuyorsan dene, bozuk bir yer bulursan yaz.
