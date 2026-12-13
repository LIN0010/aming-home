# 阿明的小窩

使用支援 WebGL 2 的瀏覽器。開發環境已用 Node.js 24 和 npm 驗證。

```sh
npm ci
npm run dev
```

開啟 Vite 印出的網址。在雲端開發時使用 `npm run dev -- --host 0.0.0.0 --port 5173 --strictPort`。若使用者家目錄無法寫入，安裝時可改用 `npm ci --cache /tmp/aming-npm`。

- `npm test` 驗證移動、碰撞、沿牆滑動及斜向速度。
- `npm run build` 產生 dist，可用 `npm run preview` 檢查正式版本。
- `npm run offline` 另產生可直接開啟的 dist/aming-home.html。部分瀏覽器限制本機檔案保存資料，長期遊玩建議使用同一個 HTTP 網址。

## 驗收路線

1. 拖曳旋轉微縮模型，滾輪或雙指縮放。用 ↺ 回到預設角度。
2. 找到左牆照片、桌上檯燈、日記、收音機和旅行箱上的車票。點白點或物件，日記可翻三頁。右下探索紀錄會顯示 5 / 5。
3. 切換第一人稱，滑鼠或手指拖曳環視，WASD 或左下搖桿移動。正面走向書桌會停下，斜向可沿邊緣滑動。窗外每 23 秒有一班列車。
4. 在右上切換日夜與晴雨。每次載入時靜音，點喇叭或打開收音機後啟用聲音。喇叭面板可調整音量或靜音。
5. 重新整理後，檢查物件紀錄、檯燈、收音機、頁碼、音量和天氣。資料僅存放在本機瀏覽器的 localStorage，鍵名為 aming-room-v1。
6. 開啟問號說明，選擇「顯示坐姿木偶」檢視比例。角色造型等參考圖確認。日記文字與票面為本次驗收創作的暫用內容，未確認為原作設定。

## 修改位置與來源

- src/model.js 和 furniture.js 提供以公尺為單位的幾何、家具、材質與互動錨點。移動家具時一併更新 block 碰撞範圍。src/pose.js 是可替換的坐姿模型。
- src/art.js 和 environment.js 用 Canvas 繪製窗外列車、遠山、照片及地毯。窗外是動態平面景觀，可行走區域限於房間。
- src/main.js 管理相機與輸入，navigation.js 計算碰撞，interactions.js 管理故事文字、互動與保存，sound.js 用 Web Audio 即時合成環境音和旋律。
- 場景模型、貼圖、車站圖標和聲音均為本專案程式生成。字型使用系統字型。3D 引擎採 [Three.js](https://threejs.org/)，介面線條圖示採 [Lucide](https://lucide.dev/)，授權文字隨附於 public/licenses.txt。建置工具為 [Vite](https://vite.dev/)。

## 手機發布

GitHub Pages 直接從 main 的根目錄發布。[遊玩網址](https://lin0010.github.io/aming-home/play/) 使用 play/ 內的靜態版本，網站根目錄也會自動導向該處。gh-pages 是首次建置的備份，並非目前的發布來源。

更新遊戲時請執行 `npm test && npm run pages`，將原始碼和重新產生的 play/ 一起提交至 main。請勿手動修改 play/ 內的檔案。
