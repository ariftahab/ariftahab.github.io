---
title: neon-review-mcp
summary: Claude Code'un yaptığı işi Gemini 4 Neon'a review ettiren küçük bir MCP sunucusu.
lead: Claude Code'dan Antigravity CLI (agy) üzerinden Gemini 4 Neon'a kod ve doküman review'ı yaptıran, Claude Code plugin'i olarak kurulan bir MCP sunucusu.
year: 2026
stack: [mcp, claude code plugin, antigravity cli, gemini 4 neon]
order: 6
github: https://github.com/ariftahab/neon-review-mcp

diagram:
  cols: 7
  caption: Claude dosyaları ve diff'i seçer, sunucu içerikleri kendisi okuyup isteme gömer; Neon araçsız, salt okunur bir sandbox'ta yalnız review yazar
  nodes:
    - { id: claude, label: Claude Code, sub: neon_review çağrısı, col: 0, row: 0 }
    - { id: server, label: server.py, sub: dosya + git diff · filtre, col: 2, row: 0, hl: true }
    - { id: agy, label: agy, sub: plan modu · sandbox, col: 4, row: 0 }
    - { id: neon, label: Gemini 4 Neon, sub: review, col: 6, row: 0 }
  edges:
    - { from: claude, to: server, both: true, label: istek / bulgular }
    - { from: server, to: agy, both: true, label: stream-json }
    - { from: agy, to: neon, both: true }
---

## Özet

neon-review-mcp, Claude Code'un bitirdiği bir işi ikinci bir modele, Gemini 4 Neon'a review ettiren bir MCP sunucusu. Claude'a "Neon'a review ettir" demek yetiyor: sunucu ilgili dosyaları ve `git diff`'i toplayıp Antigravity CLI'ye (`agy`) veriyor, Neon'un bulgularını Claude'a geri getiriyor. Claude da bu bulguları tek tek doğrulayıp düzeltiyor.

Tek dosyalık bir Python sunucusu (`server.py`, ~190 satır). Bağımlılıkları dosyanın başında yazılı, `uv` kendisi kuruyor. Claude Code plugin'i ve kendi marketplace'i olarak paketlendi, tek komutla kuruluyor. Neden yazdığımı [ayrı bir yazıda](/tr/yazilar/opus-ve-neon/) anlattım.

## Ne işe yarıyor?

Aynı modelin kendi işini tekrar review etmesi, onun kaçırdığı şeyleri pek yakalamıyor. Farklı bir modelin bakması daha çok şey buluyor. Bu sunucu o ikinci bakışı Claude Code oturumunun içine taşıyor; terminal değiştirmeden, dosya kopyalamadan.

Kullanımı doğal dille:

- "Neon'a `main...HEAD` diff'ini review ettir."
- "Neon'a `schemas/bulgu.py` ve testlerini issue'daki kapsama göre incelet."

Neon'un cevabı önem sırasına göre bulgular olarak geliyor (kritik / önemli / küçük), her birinde dosya, mümkünse satır ve somut öneri var. Claude bunları körü körüne uygulamıyor; her bulguyu koda bakarak doğruluyor, yanlış olanları gerekçesiyle eliyor.

## Teknik kısım

### Akış

Araç parametreleri basit: `talimat` (Neon'dan ne istendiği), `dosyalar` (göreli yollar), `diff_araligi` (ör. `main...HEAD`), `model` (`gemini-4-neon-low` … `-xhigh`) ve zaman aşımı. Sunucu dosyaların içeriğini ve diff'i kendisi okuyup tek bir isteme gömüyor, `agy`'yi bir alt süreç olarak çalıştırıyor ve cevabı onun stream-json çıktısındaki `result` olayından okuyor.

İki pratik engel tasarımı belirledi:

- **İstem stdin'den gidiyor.** `agy -p` stdin okumuyor, Windows komut satırı da ~32 bin karakterle sınırlı. Büyük bir diff komut satırına sığmaz. Bu yüzden istem `--input-format stream-json` ile tek bir JSON satırı olarak stdin'e yazılıyor.
- **Neon'a "dosyayı oku" denmiyor.** Dosya okumak araç izni gerektiriyor ve izin verilmeyince print modu hiçbir şey demeden bitiyor. İçeriği sunucunun gömmesi bu sorunu çözüyor, üstelik Neon'un neyi gördüğünü tam olarak belirliyor.

### Güvenlik

Neon'a hiçbir araç yetkisi verilmiyor. `agy` `--mode plan --sandbox` ile, boş bir geçici klasörde çalışıyor; izinleri atlayan bayrak kullanılmıyor. Neon yalnız okuyor, depoya dokunamıyor.

Dosyalar Google'a gittiği için neyin isteme girdiği de sınırlı:

- Yalnız çalışma dizininin içi okunuyor; `../`, mutlak yol ya da dışarı çıkan symlink reddediliyor.
- `.env*`, `credentials.json`, SSH anahtarları, `.pem`/`.key` gibi sır dosyaları ve `.git`, `.ssh`, `node_modules`, `data/` gibi klasörler hem dosya listesinden hem diff'ten çıkarılıyor. Hariç klasörler plugin ayarından genişletilebiliyor.
- Atlanan dosyalar cevabın sonunda listeleniyor, böylece review'un neyi görmediği belli oluyor.
- Araç MCP'de `readOnlyHint` (depoyu değiştirmez) ve `openWorldHint` (içerik dışarı gider) ile işaretli.

### Neon'un talimatı

Sistem istemi kısa: bulguları önem sırasıyla ver, emin olmadığını "doğrulanmalı" diye işaretle, mesajda olmayanı varsayma, sorun yoksa açıkça söyle ve bulgu uydurma. Yazım ve üslup gibi dil konularını bulgu olarak yazmaması da isteniyor; review'un işin doğruluğuna odaklanması için.

### Paketleme ve test

Plugin, kurulumda üç ayar soruyor: varsayılan model, hariç klasörler ve `agy` PATH'te değilse yolu. Windows'ta winget klasörü kendiliğinden bulunuyor.

```
/plugin install neon-review --marketplace ariftahab/neon-review-mcp
```

Testler `agy`'yi hiç çağırmıyor. Yol filtreleri, diff'ten dosya hariç tutma ve üretilen komut satırı sahte bir `subprocess` ile sınanıyor.
