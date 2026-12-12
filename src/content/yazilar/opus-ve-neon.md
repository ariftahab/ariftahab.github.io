---
title: Opus'un işini neden Neon'a review ettiriyorum
subtitle: Aynı modele kendi işini tekrar okutmak, kaçırdıklarını bulmaya yetmiyor. Farklı bir modelin ikinci bakışı yetiyor.
date: 2026-12-11
proje: neon-review-mcp
---

Kodlarımın çoğunu Claude Code'da Opus 5.5 ile yazıyorum. Bir iş bittiğinde genelde Opus'a bir de review ettiriyordum. Bir süre sonra bir şey dikkatimi çekti: Opus kendi yazdığını tekrar okuduğunda bazı yerleri yine kaçırıyordu. Sonradan başka bir yoldan fark ettiğim hatalar, review'dan "sorun yok" diye geçmiş oluyordu.

## Hipotez

Bir model kendi işini review ederken, işi yazarken yaptığı varsayımları büyük ölçüde yeniden yapıyor. Yanlış anladığı bir gereksinimi review'da da aynı şekilde yanlış anlıyor, atladığı bir kenar durumu yine atlıyor. Kör noktası aynı kalıyor. Farklı bir modelin, farklı varsayımlarla ve aynı bağlam olmadan bakması bu kör noktaları daha iyi yakalamalı.

İkinci model olarak Gemini 4 Neon'u seçtim. Önceden Neon'un yaptığı işleri beğenmiştim; özellikle bir işi baştan sona okuyup tutarsızlıkları yakalamasını.

## Kurulum

Elle yapmak zahmetliydi: dosyaları kopyala, başka bir pencereye yapıştır, cevabı geri getir. Bunun yerine Antigravity CLI (`agy`) üzerinden çalışan küçük bir MCP sunucusu yazdım: [neon-review-mcp](/tr/projeler/neon-review-mcp/). Artık Claude Code oturumunda "Neon'a review ettir" demem yetiyor. Sunucu ilgili dosyaları ve diff'i Neon'a gönderiyor, bulgular Claude'a geri geliyor.

## İlk test

İlk denemede, Opus'un yazıp kendisinin de review ettiği bir işi Neon'a verdim. Beklediğimden çok fazla şey çıktı. Opus'un hiç fark etmediği eksikler ve doğrudan yanlış yaptığı yerler vardı. Bulguları Claude'a tek tek doğrulattım; çoğu gerçekti.

Hipotezim tuttu. Sorun Opus'un yetersiz olması değil; hiçbir modelin kendi işine dışarıdan bakamaması.

## Şimdi nasıl çalışıyorum

Her işin sonunda Neon'a review ettiriyorum. Akış şöyle:

1. Opus işi yazıyor.
2. Neon diff'i ve ilgili dosyaları review ediyor.
3. Opus her bulguyu koda bakarak doğruluyor; gerçek olanları düzeltiyor, yanlış olanları gerekçesiyle eliyor.

Üçüncü adım önemli. Neon da hata yapıyor, bazen olmayan bir sorunu buluyor. Bulguları körü körüne uygulamak yerine doğrulatınca iki modelin güçlü yanları birleşiyor: biri bulduruyor, diğeri eliyor.

Bu alışkanlığın faydasını çok gördüm. Daha önce iş bittikten sonra çıkan hataların önemli bir kısmı artık review aşamasında yakalanıyor.
