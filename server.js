const express = require('express') // 載入網頁框架
const {Server} = require('socket.io') // 載入即時通訊服務
const app = express() // 建立應用程式
app.use(express.static(__dirname + '/public')) // 僅公開遊戲目錄
const port = Number(process.env.PORT || 3000) // 讀取指定埠號
const http = app.listen(port, () => console.log('動物園已啟動，埠號', http.address().port)) // 啟動網站
const origins = (process.env.ALLOW_ORIGIN || '').split(',').map(v => v.trim()).filter(Boolean) // 解析允許的來源
const io = new Server(http, {cors:{origin:origins}, maxHttpBufferSize:4096}) // 設定跨域及封包上限
const players = new Map() // 以連線識別碼管理玩家
const rank = [] // 排行榜僅存於記憶體
const valid = (v, max) => Number.isInteger(v) && v >= 0 && v <= max // 檢查整數範圍
const fresh = () => ({correct:0, firstTry:0, start:performance.now()}) // 使用伺服器單調時鐘計時
io.on('connection', socket => { // 接受新連線
  const id = socket.id // 使用伺服器產生的識別碼
  socket.emit('rank', rank) // 同步目前名次
  function listen(event, action) { // 統一處理資料和回覆
    socket.on(event, (data, ack) => { // 接收事件及選用的回呼
      const ok = !!(data && typeof data === 'object' && !Array.isArray(data) && action(data)) // 排除不合格式的封包
      if (typeof ack === 'function') ack({ok}) // 告知是否接受
    }) // 完成監聽設定
  } // 結束共用函式
  listen('join', ({nickname, character}) => { // 玩家加入
    if (players.has(id) || typeof nickname !== 'string' || !valid(character,3)) return false // 禁止重複加入或無效角色
    nickname = nickname.trim().normalize() // 整理名稱
    if (!nickname || [...nickname].length > 12 || /[\p{Cc}\p{Cf}]/u.test(nickname)) return false // 限制字數及控制字元
    players.set(id,{id,nickname,character,x:0,z:62,facing:0,...fresh()}) // 在入口建立玩家
    socket.join('zoo') // 通過驗證後加入公共頻道
    io.to('zoo').emit('notice',nickname+' 加入了動物園') // 顯示入園通知
    return true // 確認加入
  }) // 結束加入事件
  listen('chat', ({message}) => { // 接收公共訊息
    const p=players.get(id) // 暱稱只採用已登記資料
    if (!p || typeof message!=='string') return false // 拒絕未加入或非文字內容
    message=message.trim().normalize() // 移除首尾空白
    if (!message || [...message].length>120 || /[\p{Cc}\u202a-\u202e\u2066-\u2069]/u.test(message)) return false // 過濾過長文字與控制碼
    const now=performance.now() // 使用伺服器時間
    if (now-p.lastChat<600) return false // 限制連續發言
    p.lastChat=now // 更新發言時間
    io.to('zoo').emit('chat',{id,nickname:p.nickname,message}) // 包含發言者在內全員接收
    return true // 確認送達伺服器
  }) // 完成聊天監聽
  listen('move', ({x,z,facing}) => { // 更新座標與面向
    const p = players.get(id) // 取得自己的角色
    if (!p || ![x,z,facing].every(Number.isFinite) || Math.abs(x)>100 || Math.abs(z)>100 || Math.abs(facing)>Math.PI) return false // 檢查地圖邊界及弧度
    Object.assign(p,{x,z,facing}) // 僅更新白名單欄位
    return true // 確認移動
  }) // 結束移動事件
  listen('progress', ({correct, firstTry}) => { // 接收累計成績
    const p = players.get(id) // 取得玩家
    if (!p || p.correct===6 || !valid(correct,6) || !valid(firstTry,correct)) return false // 排除超限或已完成者
    if (correct<p.correct || firstTry<p.firstTry || firstTry-p.firstTry>correct-p.correct) return false // 防止倒退及不合理增量
    Object.assign(p,{correct,firstTry}) // 儲存最新進度
    if (correct===6) { // 六題全對才登榜
      rank.push({place:rank.length+1,id,nickname:p.nickname,correct,firstTry,finishedAt:Date.now(),elapsedMs:Math.round(performance.now()-p.start)}) // 依伺服器收件順序記錄名次及毫秒
      io.emit('rank',rank) // 同步新榜單
    } // 完成結算
    return true // 確認進度
  }) // 結束進度事件
  listen('reset', ({key}) => { // 接收老師重置要求
    if (!process.env.TEACHER_KEY || key!==process.env.TEACHER_KEY) return false // 未設定密碼或驗證失敗時拒絕
    rank.length=0 // 清空本局名次
    const next=fresh() // 統一新局起點
    for (const p of players.values()) Object.assign(p,next) // 保留角色並重設進度
    io.emit('reset') // 通知前端清除集章
    io.emit('rank',rank) // 廣播空榜
    return true // 確認重置
  }) // 結束重置事件
  socket.on('disconnect',()=>players.delete(id)) // 離線移除角色，保留名次
}) // 結束連線處理
setInterval(()=>{ // 固定頻率同步
  if (players.size) io.volatile.emit('players',Array.from(players.values(),({id,nickname,character,x,z,facing})=>({id,nickname,character,x,z,facing}))) // 廣播所有玩家公開資料
},100) // 每一百毫秒執行一次
