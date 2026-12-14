---
title: poe2-assistant
summary: Path of Exile 2 için görsel build çalışma alanı ve deterministik mekanik danışmanı.
lead: Path of Building 2 ve Mobalytics build'lerini içe aktaran, pasif ağaç yolunu ve eşya DPS'ini deterministik hesaplayıp yerel Antigravity CLI (agy) ile analiz eden açık kaynaklı bir Path of Exile 2 masaüstü uygulaması.
year: 2026
stack: [fastapi, next.js, antigravity cli, sqlite]
order: 7
github: https://github.com/ariftahab/poe2-assistant
openSource: true

diagram:
  cols: 6
  caption: karakter verisi PoB2 veya Mobalytics'ten çekilir; pasif rota, eşya DPS'i ve wiki sorguları deterministik çalışır, LLM yalnız bu doğrulanmış bağlamla analiz yazar
  nodes:
    - { id: ui, label: çalışma alanı, sub: Next.js · sürükle-bırak, col: 0, row: 0 }
    - { id: api, label: FastAPI, sub: tek sunucu · stream, col: 2, row: 0, hl: true }
    - { id: agy, label: agy CLI, sub: Gemini 4 Neon, col: 4, row: 0 }
    - { id: ans, label: analiz, sub: build tavsiyesi, col: 5, row: 0, hl: true }
    - { id: tools, label: PoE 2 motoru, sub: "5.422 pasif · DPS · wiki", col: 2, row: 1, store: true }
    - { id: db, label: Build Memory, sub: SQLite oturumları, col: 4, row: 1, store: true }
    - { id: import, label: PoB2 / Mobalytics, sub: kod · link · yerel XML, col: 0, row: 1 }
  edges:
    - { from: ui, to: api, both: true }
    - { from: api, to: agy, both: true, label: stream-json }
    - { from: agy, to: ans }
    - { from: import, to: ui }
    - { from: api, to: tools, both: true, dashed: true }
    - { from: api, to: db, both: true, dashed: true }
---

## Özet

poe2-assistant, Path of Exile 2 karakter build'lerini incelemek, eşya yükseltmelerini kıyaslamak ve pasif ağaç rotalarını hesaplamak için yazdığım açık kaynaklı, yerel çalışan bir çalışma alanı. FastAPI arka ucu ile statik export edilmiş Next.js arayüzünü tek bir sunucuda birleştiriyor. Ücretli bir LLM API anahtarı gerektirmiyor; yanıtları yerel Antigravity CLI (`agy`, Gemini 4 Neon) üzerinden akıtıyor, sayısal ve mekanik hesapları ise modele bırakmadan kendi deterministik araçlarıyla yapıyor.

## Ne işe yarıyor?

Path of Exile 2'de bir build'i değerlendirmek aynı anda ekipman, yetenek taşları, destek taşları ve 5.422 düğümlük pasif ağaç arasında gidip gelmeyi gerektiriyor. Sohbet penceresine bunları metin olarak yapıştırmak yerine karakterin tamamını görsel bir çalışma alanına alıyor:

- **Görsel build çalışma alanı.** Sol panelde her karakter için ayrı build ortamları, ortada `poe2wiki.net` görselleriyle ekipman paperdoll'u, 3 sütunlu yetenek/destek taşı ızgarası ve etkileşimli pasif ağaç haritası duruyor. Herhangi bir eşyayı, yeteneği veya pasif düğümü doğrudan sohbete sürükleyip sinerji ya da yükseltme sorabiliyorsun.
- **Path of Building 2 ve Mobalytics içe aktarma.** PoB2 paylaşım kodu, `pobb.in` bağlantısı, Mobalytics build URL'si ya da bilgisayardaki yerel PoB2 XML dosyasını tek tıkla yenileyerek karakteri çekiyor ve gerçek oyun içi görsellerle zenginleştiriyor.
- **Sayısal hesapları LLM'e bırakmama.** Oyun içinden `Ctrl+C` ile kopyalanan eşyaların pDPS, eDPS, toplam DPS, kritik ve direnç değerleri ile pasif ağaçtaki en kısa yol puan maliyeti model cevap yazmadan önce kodla hesaplanıyor.
- **Kalıcı Build Memory.** Her karakter ortamı kendi sohbet geçmişi ve sabitlenmiş karakter özetiyle SQLite'ta (`sessions.db`) saklanıyor; sohbetler `agy` tarafında kaldığı yerden devam ediyor.

![PoE 2 Assistant çalışma alanı: sol panelde build ortamları, ortada ekipman/yetenek/pasif ağacı, sağda sohbet](/img/poe2-assistant/workspace.jpg)

## Teknik kısım

### Deterministik PoE 2 araçları

Dil modellerinin oyun mekaniklerinde en çok yanıldığı yerler sayılar ve güncel yama verisi. Bu yüzden kritik parçaları `backend/scripts/poe2_tool.py` altında ayrı CLI araçlarına ayırdım:

- **Pasif ağaç graf motoru (`passive_tree.py`).** PoE 2 v1.0 pasif ağacının tamamını (`tree.json`, 5.422 düğüm) graf olarak tutuyor. İki düğüm arasındaki en kısa yolu BFS ile buluyor, gereken puan maliyetini ve rota boyunca toplanan statları birebir çıkarıyor.
- **Eşya DPS ve direnç ayrıştırıcısı (`item_parser.py`).** Oyun içinden `Ctrl+C` ile kopyalanan ham metni okuyup fiziksel, elemental ve toplam DPS ile dirençleri deterministik hesaplıyor.
- **Canlı wiki sorguları.** `poe2wiki.net` MediaWiki ve Cargo API üzerinden yapılandırılmış eşya ve yetenek verisi çekiyor; sonuçları 12 saat önbellekte tutuyor.

### Ajan akışı ve tek sunuculu kurulum

`backend/app/agent.py`, sohbete sürüklenen eşya/yetenek bağlamını, SQLite'taki Build Memory'yi ve deterministik ön hesapları birleştirip `agy` CLI'ye `stream-json` olarak iletiyor. Next.js arayüzü statik çıktı (`frontend/out`) olarak derlenip doğrudan FastAPI üzerinden sunuluyor; böylece ayrı bir frontend sunucusu çalıştırmaya gerek kalmadan tek bir komutla (Windows'ta sessiz masaüstü başlatıcısıyla) ayağa kalkıyor.

Depo MIT lisansı altında açık kaynaklı; Antigravity, Claude Code, Codex, Cursor ve Gemini CLI için hazır kurulum rehberi (`SETUP.md`) ve ajan becerileri (`.agents/skills/poe2-oracle`) ile birlikte geliyor.
