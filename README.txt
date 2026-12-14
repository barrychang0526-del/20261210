動物園六站集章賽
單機版請直接用 Chrome 開 ZooPlay.html。多人版請照下方步驟啟動，勿使用 Live Server。
使用 Node.js 22 或 24。在解壓縮的資料夾開啟終端機，Mac 執行 bash Start.command
其他系統先 npm ci，再設定環境變數 TEACHER_KEY 後執行 npm start。未設定密碼時禁止重置。
在瀏覽器開啟 http://localhost:3000，兩個分頁分別取名，移開入口即可看到橘色隊友。
同一區域網路可用主機內網 IP 取代 localhost。校園網路隔離可能阻擋連線。
完賽排行榜可展開，老師重置會保留位置、清空集章並統一重新計時。重連重新加入，舊名次仍保留。關機清空所有資料。
GitHub Pages 只能放前端。請另部署 HTTPS Node 主機，將 ALLOW_ORIGIN 設為 https://barrychang0526-del.github.io
在 public/index.html 將 /socket.io/socket.io.js 加上 HTTPS 後端網域前綴，並改用 io('https://你的後端網域',{autoConnect:false})。
本版預設同站使用。請勿將老師密碼寫入前端或上傳。公開環境請使用 HTTPS。
join {nickname,character} 角色 0–3，帽子加 1、背包加 2。move {x,z,facing} 座標 ±100、弧度 ±π。
progress {correct,firstTry} 送出累計值，最多六題。reset {key} 由老師操作。回呼 {ok}。
players 每 100 毫秒同步。rank 依完成先後，elapsedMs 為毫秒。伺服器檢查數值但不核對實際答案，適合課堂體驗。
左下角全園聊天室可按 Enter 或送出，點標題可收合。訊息限 120 字，間隔 0.6 秒。只廣播給當時已加入的玩家，各分頁最多顯示最近 100 行。
