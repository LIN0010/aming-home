# aming-home
阿明的小窩｜可探索的 3D 鐵道生活空間

[開啟遊戲](https://lin0010.github.io/aming-home/play/) · [開發與驗收指南](GUIDE.md)

## 客廳電視

點電視或沙發上的「電視遙控器」選片。離電視越遠，音量越小。坐在沙發上觀看時會自動調整視角。畫面過小或受遮擋時會顯示 YouTube 暫停提示。本機影片能繼續聽，YouTube 會暫停，可放大或走近後續播。

[沙發原視野](docs/room-tv/room.webp) · [放大](docs/room-tv/cinema.webp) · [返回](docs/room-tv/return.webp) · [起身](docs/room-tv/standing.webp) · [走遠](docs/room-tv/far.webp) · [轉頭](docs/room-tv/turned.webp) · [手機](docs/room-tv/mobile-room.webp)

截圖使用本機時間碼測試影片。雲端網路無法載入 YouTube，限制與驗收方式見 GUIDE.md。

## 第一人稱姿勢

微縮視角點家具或金點。第一人稱靠近後按 E 或點提示，拖曳環顧，再按 E 或點起身離開。

| 書桌椅 | 沙發看電視 |
| --- | --- |
| ![書桌](docs/poses/chair.webp) | ![電視](docs/poses/tv.webp) |
| **床上躺姿** | **浴缸半躺** |
| ![床](docs/poses/bed.webp) | ![浴缸](docs/poses/bath.webp) |

[中島西側椅](docs/poses/seatA.webp) · [中島東側椅](docs/poses/seatB.webp) · [手機沙發右席](docs/poses/mobile-sofaRight.webp)

## V8 浴室

![兩道拉門開啟的浴室俯視](docs/v8/top.webp)

[一樓全景](docs/v8/overview.webp) · [走廊入口](docs/v8/entry.webp) · [乾區](docs/v8/dry.webp) · [玻璃門](docs/v8/glass.webp) · [浴缸](docs/v8/tub.webp) · [淋浴](docs/v8/shower.webp)

## 一樓住宅 V6

![V6 住宅](docs/v6/overview.webp)

[床側通道](docs/v6/bedroom.webp) · [窗邊書桌](docs/v6/desk.webp) · [走廊](docs/v6/hall.webp) · [樓梯平台](docs/v6/stairs.webp)

## 舊版 V5 截圖

![微縮視角的一樓](docs/v5/overview.webp)

[玄關](docs/v5/entry.webp) · [客廳](docs/v5/living.webp) · [臥室](docs/v5/bedroom.webp) · [廚房](docs/v5/kitchen.webp) · [乾區](docs/v5/dry.webp) · [濕區](docs/v5/wet.webp) · [陽台](docs/v5/balcony.webp) · [列車](docs/v5/train.webp) · [樓梯](docs/v5/stairs.webp) · [平台](docs/v5/landing.webp) · [手機](docs/v5/mobile5.webp)

GitHub Pages 只發布 main。要在合併前驗收分支，切換到 PR 的分支後執行 `npm ci`、`npm run dev`，或執行 `npm run offline` 產生單檔網頁。詳細路線、尺寸和存檔方式見 [GUIDE.md](GUIDE.md)。
