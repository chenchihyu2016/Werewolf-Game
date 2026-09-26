# 狼人殺法官台

線下聚會用的語音法官台。一台裝置放在桌上，負責念流程、算死亡、判勝負，
讓所有人都能下場玩，不用有人專職當法官。

## 為什麼是這個形狀

- **單機法官模式**：不需要每人一台裝置，也不需要後端。身分用「傳機長按看牌」發下去。
- **程式當法官**：狼刀、解藥、毒藥、守護、獵人開槍、投票放逐都由程式結算死亡與勝負，
  真人只負責把結果念出來。
- **已出局角色照常呼叫**：夜晚流程不會因為某個角色死了就少念一段，
  否則玩家閉著眼睛也能從流程長短反推身分。

## 開發

```bash
yarn install
yarn dev        # 開發伺服器
yarn test       # 規則引擎測試
yarn lint       # ESLint
yarn build      # 產出 dist/
```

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
└─ views/         畫面（遊戲本體 / 規則 / 紀錄）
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
| 鋼琴 | `The quiet beauty of everyday life Piano Playlist.mp3` |
| 雪落 | `øneheart x reidenshi - snowfall.mp3`                  |

- 換音檔時，檔名要跟 `NIGHT_SOUND_FILES` 一致，程式不會去找其他名字
- 打開 app 時會在背景把三個音檔下載進瀏覽器的 Cache Storage，之後重新整理也不會再下載。
  **用同樣的檔名換掉音檔時，要把 `useHowl.ts` 的 `CACHE_NAME` 改成新的版本號**，不然玩家會一直播舊的檔案
- 每個配樂各自記住上次停下的秒數（存在 localStorage），下一晚或下一局從那裡繼續播
- 音檔會整包進 `dist/`，越大玩家第一次載入越久
- 找不到音檔時會退回內建的 Web Audio 合成狼嚎
- 語音與配樂的音量（0–100，預設語音 100、配樂 50）在上方工具列的「語音」「配樂」調整，配樂調到 0 就停止播放

## 部署到 GitHub Pages

1. 把 repo 推上 GitHub，**設為 public**（private repo 的 Pages 需要付費方案）。
2. Repo → Settings → Pages → Source 選 **GitHub Actions**。
3. push 到 `main` 就會自動 build 並發佈。

兩個 Pages 專屬設定已經處理好了：

- **hash 路由**：Pages 沒有 SPA fallback，用 history 模式時深層網址重整會 404。
- **`base` 自動跟著 repo 名稱**：CI 會把 `VITE_BASE` 設成 `/<repo-name>/`，改 repo 名也不會壞。

> 本機直接用 `file://` 開 `dist/index.html` 時，語音合成與防鎖屏會失效 ——
> 這兩個 API 需要 HTTPS 或 localhost，不是 bug。用 `npm run preview`。

## 現況與後續

已完成：核心六角色（狼人、預言家、女巫、獵人、守衛、平民）的完整流程、
發牌、夜晚結算、獵人開槍、投票、勝負判定、MVP 紀錄、規則說明。

規則引擎已支援但尚未接上介面的角色：熊人、白痴、白狼王、隱狼、
騎士、守墓人、狼美人、丘比特情侶。

# Werewolf-Game
