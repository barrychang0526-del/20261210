#!/bin/bash
cd "$(dirname "$0")" || exit 1 # 進入專案目錄
command -v npm >/dev/null || { echo '請先安裝 Node.js LTS'; exit 1; } # 確認執行環境
npm ci --no-audit --no-fund || exit 1 # 安裝鎖定版本
read -rs -p '請設定本次老師密碼（留空停用重置） ' TEACHER_KEY # 隱藏輸入
echo # 換行
export TEACHER_KEY # 交給伺服器
echo "本機網址 http://localhost:${PORT:-3000}" # 顯示本機入口
ip=$(ipconfig getifaddr en0 || ipconfig getifaddr en1) # 取得常見網卡位址
if [ -n "$ip" ]; then echo "同網路網址 http://$ip:${PORT:-3000}"; fi # 顯示同學可嘗試的網址
if [[ "$OSTYPE" == darwin* ]]; then # 在 Mac 上等待網站啟動
  (for i in {1..30}; do sleep 1; if curl -fsS "http://localhost:${PORT:-3000}/" 2>/dev/null | grep -q "全園聊天室"; then open "http://localhost:${PORT:-3000}/"; break; fi; done) & # 確認遊戲已載入再開啟瀏覽器
fi # 結束自動開啟設定
npm start # 按下 Control+C 停止
