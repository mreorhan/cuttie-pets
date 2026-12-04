# Minik Dostlar

Android ve iOS için Türkçe bir hayvan oyunu. Oyun kargayla açılır. Bahçeye dokununca seçili hayvan ağzını oynatır ve ses çıkarır. Besleme düğmesi, yiyeceği hayvana götüren kısa bir animasyon başlatır. Alt sıradan karga, kedi, köpek ve ördek seçilebilir.

Sesler ve çizimler uygulama paketindedir. Oyun hesabı veya internet bağlantısı gerekmez. Sağ üstteki düğme oyun sesini açıp kapatır.

Oyun ekranında bakım çubuğu (besle, yıka, uyut, oyna, giydir), iki dilli isim etiketi ve gerçek ses/fotoğraf anahtarı var. Başlıktaki düğmeler oyunları (Kim dedi?, Gölge kimin?, Hafıza kartları, Annesini bul), çıkartma albümünü ve ebeveyn ayarlarını açar. Ebeveyn ayarları ve premium ekranı bir çarpma sorusuyla korunur. Hangi özelliğin ücretsiz, hangisinin premium olduğu [src/premium.ts](src/premium.ts) içinde tek yerde tanımlı. Mağaza satın alımı henüz bağlı değil; geliştirme derlemesinde premium ekranındaki anahtar kilitleri açar.

## Yeni hayvan eklemek

Her hayvan bir `AnimalDef` girdisidir. Çayır hayvanları [src/animals.ts](src/animals.ts), tema paketleri [src/animalPacks.ts](src/animalPacks.ts) içindedir. Zorunlu alanlar: 600×600 şeffaf çizim (`assets/animals/<id>.png`), dünya (`world`), Türkçe ve İngilizce ad, ses etiketi, yiyecek, ağız konumu (yiyeceğin uçtuğu nokta) ve aksesuar çapaları (`anchors.head`, `anchors.eyes`, `anchors.neck`, 0–1 arası). İsteğe bağlı alanlar:

- `sound` (`assets/sounds/<id>.wav`): hayvan sesi. Yoksa `soundLabel` ("Möö!") cihazın konuşma sesiyle okunur. Paket hayvanlarının henüz kaydı yok.
- `names.de`, `names.ar` ve `nameAudio`: kayıtlı isim sesleri. Kayıt yoksa cihazın konuşma sesi okur.
- `realSound`, `realPhoto` (`assets/real/<id>.wav|jpg`): "Gerçek" modunu o hayvan için açar.
- `baby` (`assets/babies/<id>.png`): en az iki hayvanda olunca "Annesini bul" oyunu açılır.
- İskelet animasyonu: [src/rigs.ts](src/rigs.ts) içine parça eklenirse hayvan dolaşır ve göz kırpar. Eklenmezse çizim nefes alıp hafifçe zıplar.

Albüm, oyunlar ve hayvan seçici yeni hayvanları kendiliğinden gösterir. Beşten fazla hayvan olunca seçici yatay kayar.

## Dünyalar (tema paketleri)

[src/worlds.ts](src/worlds.ts) sekiz dünyayı tanımlar: Çayır, Çiftlik, Savana, Okyanus, Orman, Kutup, Böcekler, Dinozorlar. Hangi dünyanın ücretsiz olduğu [src/premium.ts](src/premium.ts) içindeki `world:<id>` anahtarlarındadır (şu an Çayır ve Çiftlik ücretsiz). Çizilmiş arka planı olmayan dünyalar renklerinden basit bir manzara çizer; `assets/worlds/<id>.jpg` eklenip `background` alanına verilince o resim kullanılır. Oyunlar ve albüm sayacı yalnızca açık dünyaların hayvanlarını kullanır.

Paket çizimleri `cizimler/Minik-Dostlar-Hayvan-Paketleri` klasöründen 600×600'e küçültülerek alındı. Aksesuar çapaları göz konumlarından otomatik hesaplandı, cihazda ince ayar gerekebilir.

## Yerel çalıştırma

```sh
npm ci
npm run android   # Android SDK ve emülatör veya bağlı cihaz
npm run ios       # macOS, Xcode ve iOS simülatörü
npm run typecheck
```

## Görseller

Oyun çizimleri yerleşik ImageGen ile üretildi. Hayvan atlası ayrı karakter dosyalarına bölündü ve karga çiziminden uygulama simgesi hazırlandı. Karakterler [assets/animals](assets/animals), arka plan [assets/meadow.jpg](assets/meadow.jpg) altında.

**Karakter atlası istemi**

> Use case: illustration-story. Make ONE transparent 2x2 sprite atlas for a handcrafted mobile game for toddlers, with four adorable animal characters. Top left charcoal / slate-blue baby crow, cute and friendly, warm ochre moderately short beak facing right in 3/4 view, orange feet. Top right warm marmalade orange kitten facing front, striped with creamy belly. Bottom left warm caramel floppy-eared puppy facing front with cream muzzle. Bottom right butter yellow duckling in three-quarter view facing right with small orange beak. All four are FULL BODY sitting or standing and centered exactly in their own quadrant with generous clear transparent padding. All four the same visual scale. Each has a tiny closed mouth or closed beak, big expressive black eyes with little catchlights and a clear expressive silhouette. Style: modern premium children's picture book, cut paper / painted gouache, very softly textured solids, warm and softly rounded shapes with gentle shading, sophisticated cohesive palette, suitable for 0-3 years. True transparent background with no shadows outside the bodies, no backdrop, no floor, no marks, no lettering, no outlines around the quadrant cells. Each character must be strictly isolated inside their quadrant; no overlaps, no extents near centerlines, no cropping.

**Bahçe arka planı istemi**

> Use case: illustration-story. One portrait 2:3 mobile toddler game background and absolutely nothing else. Premium hand-painted gouache / cut-paper children's storybook illustration with subtle visible paper grain and warm cheerful deliberate colors. Top 58 percent is largely open pale powder teal blue sky with some very faint soft clouds, sunny glow at upper right, middle distance low green rolling hills. Bottom half moss-green and fresh clover-green meadow, sweeping hills and grass tuft details with little creamy white and yellow daisies on the far left and far right. A round mint-green clearing in the lower center where a sprite will stand, minimal contrast and empty foreground center. A tiny cluster of flowers may decorate the lower sides. Ground horizon around 57 percent down. Whimsical layered scenery, harmonious color fields and lovely soft paper texture. No animals, no figures, no trees, no typography, no buttons, no UI, full bleed illustration.

## Hayvan sesleri

Dört hayvan sesi gerçek kayıtlardan alındı. Klipler kısaltıldı, ses seviyeleri dengelendi ve çevrimdışı oynatma için WAV olarak uygulamaya eklendi.

| Hayvan | Kayıt | Kullanım koşulu |
| --- | --- | --- |
| Karga | [American Crow – G McGrane](https://commons.wikimedia.org/wiki/File:American_Crow.ogg) | Kamu malı |
| Kedi | [Meow of a pleading cat – Heismark](https://commons.wikimedia.org/wiki/File:Meow_of_a_pleading_cat.oga) | Kamu malı |
| Köpek | [Single Dog Bark – kwahmah_02](https://freesound.org/people/kwahmah_02/sounds/277058/) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| Ördek | [Duck Quack – gibarroule](https://freesound.org/people/gibarroule/sounds/365133/) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |

## Hareketler

Bekleme hareketleri arasında göz kırpma, kanat açma, kulak oynatma ve kuyruk sallama bulunur. Karga uçup bahçeye döner, kedi bahçede dolaşır, köpek kulübesine uğrar ve ördek havuza atlar. Sistem hareketi azaltma ayarı açıkken sahne turları durur. Dokunma ve besleme kullanılabilir.

**Kulübe ve havuz istemi**

> Create a single 2x1 sprite atlas with exactly two separate wide landscape props for the same children's mobile game. Style warm softly shaded cut paper gouache painted with subtle grain and clean rounded silhouettes, high aesthetic quality. Left cell: small charming wood doghouse with sage green plank walls, coral ochre roof and dark open arched door, straight frontal view with very slight side depth, no accessories, no sign or text, isolated on transparent background. Right cell: shallow small oval garden duck pond viewed from slightly above, blue turquoise water, soft water ripples, low pale rounded smooth stone rim, a tiny tuft of reeds at the right rim only, no animals, no reflections outside; transparent around the oval. No soil base beneath either element, no horizon, no background, no dividers. Each prop centered with generous transparent padding inside its own half. No overlap. Strictly two separate silhouettes.

**Yürüyüş profili istemi**

> Character turnaround artwork for animation. Reference image is the exclusive character design and texture reference. Draw only the orange tabby kitten from the top right of the reference and the caramel floppy-eared puppy from its bottom left. Layout a single transparent 2x1 atlas with kitten on left and puppy on right, each a separate centered full body sprite with lots of transparent padding, no overlap. Both face RIGHT in a true side view, standing in a natural four-legged walking stance with all four paws visible, far-side paws slightly darker to distinguish them, tail extending backwards to the left and gently curving upward. Keep all four legs readable and distinguishable from body, and avoid any bent or raised paws, as they will be animated later. Keep the fluffy softly textured paper gouache style, rounded head, exact fur color/markings and overall proportions of each reference character. No other animals, no grass or floor shadows, no horizon, no text or symbols, no divider. Preserve alpha transparency.
