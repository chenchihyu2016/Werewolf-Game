# 狼人殺

兩種玩法：

- **單機法官**（`/#/judge`）：一台裝置放在桌上，負責念流程、算死亡、判勝負，讓所有人都能下場玩。
- **多人連線**（首頁「開一場新的對局」）：每位玩家用自己的手機掃 QR Code 加入，只看得到自己的牌，
  夜晚行動、發言、投票都在自己手機上操作。同場地或遠端都能玩，遠端時玩家的發言另外用通話軟體。

## 為什麼是這個形狀

- **單機法官模式**：不需要每人一台裝置，也不需要後端。身分用「傳機長按看牌」發下去。
- **多人連線由 server 持有狀態**：每支手機只收到自己能看的資訊，看不到別人的身分。
- **程式當法官**：狼刀、解藥、毒藥、守護、獵人開槍、投票放逐都由程式結算死亡與勝負，
  真人只負責把結果念出來。
- **已出局角色照常呼叫**：夜晚流程不會因為某個角色死了就少念一段，
  否則玩家閉著眼睛也能從流程長短反推身分。

## 開發

需要 Node 22（`nvm use`），`wrangler` 不支援更舊的版本。

```bash
yarn install
yarn dev          # 前端開發伺服器
yarn dev:server   # 多人連線的後端（http://localhost:8787，同區網的手機也連得到）
yarn test         # 規則引擎、房間邏輯與小規模多局模擬
yarn sim          # 多局模擬報告；SIM_SEEDS=50 yarn sim 每種板子跑 50 局
yarn lint         # ESLint
yarn build        # 產出 dist/
yarn deploy       # build 並部署到 Cloudflare（見下方）
```

**上帝視角**：同時開 `yarn dev` 與 `yarn dev:server`，打開 `/#/dev/table`。
一個畫面排 7–16 格玩家，每格可以手動操作，或勾「自動」交給機器人。

這個專案用 **yarn classic**（`packageManager` 欄位已鎖定版本，CI 靠 corepack 啟用）。
請不要用 npm 安裝 —— 會產生第二份 lockfile，CI 與本機的版本就會對不上。

> git hook 裡刻意用 `npx` 而不是 `yarn`：部分 git GUI 客戶端的 PATH 沒有 yarn，
> 但只要 Node 在 PATH 上 `npx` 就能用，hook 比較不會無聲失效。

## 架構

```
src/
├─ game/          純函式規則引擎，不依賴 Vue，唯一寫測試的地方
│  ├─ roles.ts      角色定義與陣營分類
│  ├─ presets.ts    各人數的板子
│  ├─ nightFlow.ts  依存活角色組出夜晚步驟
│  ├─ resolve.ts    一晚的行動 → 死亡種子
│  ├─ deaths.ts     死亡佇列（處理殉情等連鎖死亡）
│  ├─ win.ts        屠邊／屠城／第三方勝負判定
│  └─ bear.ts       熊人鄰座偵測
├─ stores/        Pinia：遊戲狀態機、MVP 紀錄
├─ composables/   語音、防鎖屏、計時器
├─ components/    共用 UI
└─ views/         畫面（首頁 / 單機法官 / 多人房間 / 規則 / 紀錄）
worker/           多人連線後端（Cloudflare Worker + Durable Object）
├─ src/engine.ts  多人版遊戲引擎，純函式，沿用 src/game/ 的規則
├─ src/lobby.ts   房間：加入、座位、主持人、設定、訊息分派
├─ src/room.ts    Durable Object：WebSocket、存檔、計時（alarm）
├─ src/bot.ts     機器人的決策，上帝視角與多局模擬共用
└─ src/__tests__/simulate.spec.ts  多局模擬與自動檢查
```

**死亡為什麼要用佇列**：死亡會連鎖。狼刀了情侶其中一人 → 另一人殉情 →
殉情的剛好是獵人 → 開槍 → 打中另一對情侶。一次性計算處理不了這種遞迴，
所以 `deaths.ts` 用佇列逐一展開，需要玩家再選一次目標的技能（獵人）
則回報到 `pending`，由互動層拿到選擇後再餵新的種子進來。

## 夜晚配樂

開始頁面可以選擇三種夜晚配樂，天黑時約 4 秒淡入並循環播放，天亮後約 4 秒淡出。音檔放在 `public/audio/`，
檔名對應寫在 `src/composables/useHowl.ts` 的 `NIGHT_SOUND_FILES`：

| 選項 | 檔案                                                   |
| ---- | ------------------------------------------------------ |
| 狼嚎 | `howl.mp3`                                             |
| 鋼琴 | `Chopin - Nocturne in E Flat Major (Op. 9 No. 2).mp3`  |
| 雪落 | `øneheart x reidenshi - snowfall.mp3`                  |

- 換音檔時，檔名要跟 `NIGHT_SOUND_FILES` 一致，程式不會去找其他名字
- 打開 app 時會在背景把三個音檔下載進瀏覽器的 Cache Storage，之後重新整理也不會再下載。
  **用同樣的檔名換掉音檔時，要把 `useHowl.ts` 的 `CACHE_NAME` 改成新的版本號**，不然玩家會一直播舊的檔案
- 每個配樂各自記住上次停下的秒數（存在 localStorage），下一晚或下一局從那裡繼續播
- 音檔會整包進 `dist/`，越大玩家第一次載入越久
- 找不到音檔時會退回內建的 Web Audio 合成狼嚎
- 語音與配樂的音量（0–100，預設語音 100、配樂 50）在上方工具列的「音量」調整，配樂調到 0 就停止播放
- 多人連線時每支手機各自調音量：主持人的手機預設開聲音，其他手機預設靜音

## 部署到 Cloudflare

前端與後端部署在同一個 Cloudflare Worker：網頁是 Worker 的靜態檔案，`/rooms` 開頭的路徑是房間的 API 與 WebSocket。
免費方案就夠用，不需要信用卡。

1. 註冊 Cloudflare：https://dash.cloudflare.com/sign-up
2. 登入：`NODE_OPTIONS=--use-system-ca npx wrangler login`，在打開的瀏覽器頁面按 Allow。
   用 `npx wrangler whoami` 確認登入成功。
3. 部署：`yarn deploy`。第一次部署時，Cloudflare 會請你取一個 `workers.dev` 子網域。
4. 網址是 `https://werewolf.<子網域>.workers.dev`。

- **hash 路由**：網址用 `/#/room/房號` 的形式，重新整理不會 404。
- **房間會自動刪除**：閒置 24 小時後，房間連同資料一起刪除。
- **`--use-system-ca`**：電腦上有攔截 HTTPS 的資安軟體時（例如 Check Point Harmony SASE），
  Node 預設不信任它的憑證，wrangler 會出現 `UNABLE_TO_GET_ISSUER_CERT_LOCALLY`。
  這個參數讓 Node 改用系統鑰匙圈的憑證，`yarn dev:server` 與 `yarn deploy` 已經內建。

> 本機直接用 `file://` 開 `dist/index.html` 時，語音合成與防鎖屏會失效 ——
> 這兩個 API 需要 HTTPS 或 localhost，不是 bug。

## 現況與後續

已完成：

- 14 種角色（狼人、預言家、女巫、獵人、守衛、平民、熊人、白痴、白狼王、隱狼、騎士、守墓人、狼美人、丘比特）
- 單機法官：發牌、夜晚結算、白天事件、投票、勝負與結束原因、提前結束、MVP 紀錄
- 多人連線：QR Code 加入、各自看牌與夜晚行動、發言、投票與 PK、斷線重連、主持權轉移、
  投票紀錄表、筆記、身分與進階打法、出局後的觀察者模式

未來：黑狼王、黑市商人、角色牌圖片、多國語言。

# Werewolf-Game
