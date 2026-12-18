---
title: "Path of Assistant'ı nasıl duyurdum"
subtitle: Kodu yazmak işin yarısıydı. İlk haftada projeyi insanlara ulaştırmak için yaptıklarım, neyin işe yarayıp neyin yaramadığı.
date: 2026-12-18
proje: poe2-assistant
---

[Önceki yazıda](/tr/yazilar/path-of-assistant-dev-log/) Path of Assistant'ın teknik tarafını anlattım. Bu yazı diğer yarısı hakkında: projeyi kimse bilmiyorsa ne kadar iyi yazıldığının bir önemi yok. İlk açık kaynak projem olduğu için bu kısmı da ilk kez yapıyordum. Neler denediğimi ve hangisinin işe yaradığını not etmek istedim.

## En çok işe yarayan: video

Bunu en başa koyuyorum çünkü farkı açık ara bu yarattı. Kendi X hesabımdaki görüntülenmelerin %97'si videolu üç paylaşımdan ve altlarındaki yanıtlardan geldi. Sadece yazı ya da ekran görüntüsü olan paylaşımlar birkaç yüz, en fazla birkaç bin kişiye ulaştı.

İki video hazırladım. Birincisi 1 dakikalık genel tanıtım: PoB2 build'ini içe aktarma, Act direnç analizi, destek taşı önerileri, pasif ağaç rotası ve Ctrl+C ile item karşılaştırması.

<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/Gkoc9WLpJpE" title="Path of Assistant 1 dakikalık demo" loading="lazy" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe></div>

İkincisi 36 saniyelik overlay videosu: oyunda bir item kopyalanıyor ve DPS karşılaştırması ekranın sağında çıkıyor.

<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/wi0swacoKSk" title="Path of Assistant oyun içi overlay demosu" loading="lazy" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe></div>

Tanıtım videosunu HyperFrames ile, uygulamanın gerçek ekran kayıtlarından yaptım. Birkaç kuralım vardı:

- **Sadece gerçek görüntü.** Mockup ya da temsili ekran yok. Oyuncu videoda ne görüyorsa uygulamayı açınca da onu görmeli.
- **Sadece İngilizce.** Kitle global olduğu için ekranda Türkçe metin ya da eski Türkçe sohbet bırakmadım. Türkçe tarafı ayrı paylaşımlarla anlattım.
- **Cevabın tamamı görünsün.** İlk versiyonda kamera sohbete fazla yakındı ve modelin cevabı kadrajdan taşıyordu. Geri çekip cevabın tamamını gösterdim. İnsanlar ne sorulduğunu ve ne cevap geldiğini aynı anda okuyabilmeli.

Videoları YouTube'a yükledim, README'nin en üstüne tıklanabilir küçük resim olarak ve proje sitesinin ana bölümüne koydum.

## Kanallar

**X.** Ana paylaşımlar kendi hesabımdan, İngilizce. Aynı paylaşımları ikinci hesabımdan Türkçe yorumla alıntıladım. Böylece iki ayrı kitleye ulaştı. Her yeni özelliği ayrı bir paylaşım olarak duyurdum ("In-game overlay UPDATE LIVE", "Trade UPDATE LIVE"). Her güncelleme yeniden paylaşmak için yeni bir sebep oldu.

**Reddit, Discord ve PoE 2 community showcase.** Oyuncuların zaten bulunduğu yerler. Projeyi doğrudan hedef kitlesinin önüne koyan kanallar bunlar.

**YouTube.** Videoların asıl evi. X'e yüklenen video X'te kalıyor ama YouTube linki README'de, sitede ve arama sonuçlarında da çalışıyor.

**Glama.** Araçlar bir MCP server olarak da açık olduğu için projeyi Glama'nın MCP server listesine ekledim. Bu oyunculardan çok geliştiricilere ulaşmak içindi.

## Proje sitesi

[pathofassistant.ariftahab.dev](https://pathofassistant.ariftahab.dev) GitHub Pages'te duran statik bir sayfa. README'yi okumayacak bir oyuncu için yaptım: video, ne işe yaradığı, nasıl kurulacağı.

Arama motorları ve AI asistanları için birkaç şey ekledim:

- **Yapılandırılmış veri:** JSON-LD, SSS bölümü, sitemap ve Google Search Console doğrulaması.
- **Video SEO:** Videolar için `VideoObject` şeması ve önemli anlar (key moments), video sitemap'i ve Open Graph video etiketleri. Link paylaşıldığında önizlemede video çıkıyor.
- **`llms.txt`:** ChatGPT, Claude ya da Perplexity'ye "PoE 2 için AI asistanı var mı" diye soran birine projenin doğru anlatılması için.
- **Ayrı sayfalar:** Tarayıcıda çalışan bir PoE 2 item DPS hesaplayıcısı, MCP sayfası ve PoB2 AI sayfası. Her biri farklı bir aramaya cevap veriyor. Hesaplayıcı da kurulum gerektirmeden projenin ne yaptığını tattırıyor.

## Güven ve ölçüm

Yeni bir projeyi indirmek risk. İnsanların bunu yapmasını kolaylaştırmak için:

- **Aynı üç sözü her yerde tekrarladım:** %100 ücretsiz, açık kaynak, API anahtarı yok. Overlay için bir de "ToS-safe" ekledim. Oyuncunun ilk sorusu "ban yer miyim?" oluyor.
- **Canlı rakamlar:** Sitedeki GitHub butonları güncel star sayısını gösteriyor. Bir GitHub Actions işi düzenli olarak clone sayılarını çekip sitedeki `stats.json` dosyasına yazıyor. GitHub trafik verisini sadece 14 gün tuttuğu için bunu ilk günlerde kurmak önemliydi. Yoksa lansman haftasının verisini sonradan göremezdim.
- **Geri bildirimi kolaylaştırmak:** Sitede hesap açmadan mesaj gönderilebilen bir form var. Herkese açık sorular ve fikirler için de GitHub Discussions'ı açtım.

Bir de şunu öğrendim: **ne istediğini söyle.** Paylaşımlardan birinde açıkça "işine yaradıysa GitHub'da star vermen daha çok oyuncunun bulmasına yardım ediyor" yazdım. İnsanlar destek olmak istiyor ama nasıl olacaklarını söylemen gerekiyor.

## Sonuç

İlk 4 günde X'teki paylaşımlar 194 binden fazla görüntülendi ve 2.900'den fazla etkileşim aldı. Bunun 1.600'den fazlası kaydetme, yani beğeniden bile fazla. GitHub'da 50 star ve 6 fork geldi. Üç farklı kişiden yedi PR birleştirdim.

## Öğrendiklerim

- **Önce video.** Yazıyla anlatmaya çalıştığım her şeyi 36 saniyelik bir video daha iyi anlattı. Bir sonraki projede videoyu en sona bırakmayacağım.
- **Her güncelleme bir paylaşım.** Tek seferlik büyük bir lansman yerine her özelliği ayrı duyurmak, projeyi birkaç gün boyunca gündemde tuttu.
- **Oyuncunun olduğu yere git.** Oyuncular GitHub'da gezinmiyor. Reddit'te, Discord'da ve X'te bulunuyorlar.
- **Ölçümü baştan kur.** Hangi paylaşımın işe yaradığını görmek için veriye ihtiyacın var, GitHub ise o veriyi iki hafta sonra siliyor.

Proje [GitHub'da](https://github.com/ariftahab/path-of-assistant). Teknik tarafı merak ediyorsan [dev log yazısına](/tr/yazilar/path-of-assistant-dev-log/) bakabilirsin.
