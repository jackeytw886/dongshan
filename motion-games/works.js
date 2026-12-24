/* 作品清單資料。新增一款作品＝在 WORKS 加一筆，index.html 會自動長出卡片。
 * id     英文代號（不重複）
 * cat    game3d 3D 遊戲｜show3d 3D 燈光秀｜play 互動裝置（網頁模擬）｜learn 學習遊戲｜real 實體裝置（放網頁試玩版）
 * name   名稱          date  年/月（作品或專案建立的月份）
 * desc   一兩句介紹    how   怎麼玩
 * url    打開的網址。會嵌在頁面裡的播放器玩
 * embed  false＝對方網站不允許嵌入，改用另開分頁
 * demo   true＝重新寫的網頁試玩版（mini.html），不是原始程式
 * img    thumbs/ 裡的縮圖檔名（800×500 webp）；沒有就用 icon（ui-icons.js 的圖示名稱）
 * cam    true＝可用攝影機體感玩        is3d  true＝有 3D 立體畫面
 * more   [[文字, 網址], …] 其他版本 */
(function (root) {
  const P = 'https://jackeytw886.github.io/', A = 'https://claude.ai/artifact/';
  const WORKS = [
    /* ── 3D 遊戲 ── */
    { id: 'slow-jog', cat: 'game3d', name: '超慢跑環保闖關', date: '2026/10', is3d: true, cam: true, img: 'jog',
      desc: '原地慢跑，水豚就在森林跑道上前進。左右移動換跑道答環保題，跳起來摘星，出拳打塑膠怪。', how: '攝影機體感、按鈕或鍵盤；可分成兩個螢幕展演', url: '3d-10-slow-jog.html',
      more: [['第一版（三跑道）', P + 'show-2026-3d-walk/']] },
    { id: 'dragon-lion', cat: 'game3d', name: '舞龍舞獅', date: '2026/10', is3d: true, cam: true, img: 'dragon',
      desc: '站到鏡頭前，揮手帶金龍飛舞，踏步讓瑞獅跳上梅花樁，在頭上比愛心會放愛心煙火。', how: '攝影機體感、滑鼠或鍵盤；可分成兩個螢幕展演', url: '3d-09-dragon-lion.html' },
    { id: 'nutrition-runner', cat: 'game3d', name: '營養衝衝跑', date: '2026/10', is3d: true, cam: true, img: 'nutrition',
      desc: '三條鐵道的城市跑酷，跑 90 秒，收集六大類食物、閃過路障，順便認識均衡飲食。', how: '方向鍵或 A D 換道、W 跳、S 滑行；也能滑手機或用攝影機', url: 'nutrition-runner/index.html' },
    { id: 'eco-hoop-3d', cat: 'game3d', name: '環境保衛戰：垃圾分類投籃', date: '2025/12', is3d: true, cam: true, img: 'eco3d',
      desc: '燈板亮出一樣垃圾，30 秒內把球投進正確的籃框：資源回收、廚餘、一般垃圾、有害垃圾。', how: '點籃框、按 1 到 4，或用攝影機站位投籃', url: P + 'basketball-eco-gamev2/3d.html',
      more: [['8×8 燈板版', P + 'basketball-eco-gamev2/'], ['第一版環保投籃機', P + 'basketball-eco-game/']] },
    { id: 'moon-run', cat: 'game3d', name: '雲羊逐月：奔跑逐月', date: '2026/10', is3d: true, cam: true, img: 'sheep',
      desc: '1 到 3 人在鏡頭前原地跑步，跑得越快，羊年燈組就一階一階亮上去，先追到明月的人獲勝。', how: '進去後按右上角「奔跑逐月」；沒有攝影機可用鍵盤交替按', url: P + '2026sheep/' },
    { id: 'gold-ingot', cat: 'game3d', name: '三羊開泰接元寶', date: '2026/10', is3d: true, demo: true, img: 'gold-ingot',
      desc: '2027 羊年的 3D 接元寶小遊戲。移動小羊接住元寶和紅包，避開鞭炮。', how: '左右方向鍵，或用手指拖曳', url: 'mini.html?g=gold-ingot' },
    { id: 'rabbit-race', cat: 'game3d', name: '兔子跑跑', date: '2026/10', is3d: true, demo: true, img: 'rabbit-race',
      desc: '雙人腳踏賽跑：左右腳交替踩是跑，雙腳一起踩是跳，撞到障礙會頭暈。', how: '1P 按 A S，2P 按 K L，兩鍵一起按是跳', url: 'mini.html?g=rabbit-race' },

    /* ── 3D 燈光秀 ── */
    { id: 'leopard-cat', cat: 'show3d', name: '石虎明月燈組', date: '2026/10', is3d: true, img: 'tiger2',
      desc: '石虎一家守著明月。播放整段燈光秀，也可以自己切換每一組燈。', how: '拖曳轉視角，上方切換 2D／3D 與燈光', url: P + '2026tiger2d3d/', more: [['較早的 3D 版', P + 'tiger/']] },
    { id: 'black-bear', cat: 'show3d', name: '臺灣黑熊《巨木之上》', date: '2026/10', is3d: true, img: 'bear',
      desc: '黑熊攀在巨木上，藍色光束從四周照亮樹幹，搭配音樂的燈光秀。', how: '拖曳轉視角，下方選正面、側面或俯視', url: P + 'show-2026-3d-bear/' },
    { id: 'muntjac', cat: 'show3d', name: '山羌《蕨海有聲》', date: '2026/10', is3d: true, img: 'deer',
      desc: '山羌藏在蕨葉之間，綠光從林下亮起，搭配音樂的燈光秀。', how: '拖曳轉視角，下方選正面、側面或俯視', url: P + 'show-2026-3d-deer/' },
    { id: 'cloud-gate', cat: 'show3d', name: '祥雲迎賓門', date: '2026/10', img: 'gate',
      desc: '燈會入口拱門的燈光控制模擬，月亮、燈籠和祥雲可以分開點亮。', how: '點上方按鈕切換每一組燈，也能看背面', url: P + '2026sheepgate/' },

    /* ── 互動裝置（網頁模擬） ── */
    { id: 'stepping-stones', cat: 'play', name: '穿越跳石陣', date: '2026/04', img: 'champagne',
      desc: '30 顆會發光的石頭，沿著藍色光圈一顆一顆踩到終點，紅色光圈不能踩。', how: '點石頭當作踩踏，90 秒內走完', url: P + 'Champagne/' },
    { id: 'stone-melody', cat: 'play', name: '跳石陣：猜旋律', date: '2026/04', img: 'melody',
      desc: '跳石陣的音樂版，每踩對一顆就響一個音，邊踩邊猜這是什麼歌。', how: '點石頭聽音，猜不到可以按提示', url: P + 'Melody/' },
    { id: 'climbing-wall', cat: 'play', name: '互動攀岩牆', date: '2026/04', img: 'climb',
      desc: '50 個會亮的岩點帶你往上爬，摸到一個就多一層音樂；還有記憶、速度、節奏和追逐模式。', how: '點亮起的岩點，先選簡單、普通或困難', url: P + 'Fcli/' },
    { id: 'time-match', cat: 'play', name: '時光對對碰', date: '2026/04', img: 'time',
      desc: '考古文物配對。把宜蘭三大遺址的文物依序連到名稱、代表意義和發現遺址，為大型觸控螢幕設計。', how: '用手指或滑鼠把文物拖到答案', url: P + 'time_match/' },
    { id: 'green-table', cat: 'play', name: '品綠食・呷飯桌', date: '2026/02', img: 'green',
      desc: '五張會說故事的餐桌，碰一下食材，就聽到它從土地到餐桌的故事。', how: '先選桌子，再點食材（有聲音）', url: P + 'green/' },
    { id: 'dongshan-explorers', cat: 'play', name: '冬山鄉探險隊', date: '2026/02', img: 'dongshan',
      desc: '用像素燈板動畫認識宜蘭冬山的八個景點，從瓜棚車站到仁山。', how: '點景點卡片，跟著分段動畫往下看', url: P + 'dongshan/' },

    /* ── 學習遊戲 ── */
    { id: 'parkour-math', cat: 'learn', name: '跑酷數學實驗室', date: '2026/11', icon: 'run',
      desc: '九個動手實驗，從座標、拋物線玩到機率，最後寫出自己的 Scratch 跑酷遊戲。', how: '直接在頁面上調數字，看角色怎麼跳', embed: false, url: A + '9juM79u9xxezBVqnaeY5Bg' },
    { id: 'hen-judge', cat: 'learn', name: '母雞叫聲判斷王', date: '2026/09', icon: 'music',
      desc: '五隻母雞代表五個英文母音，看單字、聽發音，判斷牠現在是哪一種叫聲。', how: '聽單字後選答案，答錯會少一顆蛋', embed: false, url: A + 'MvTnvPG3aXYwxsTakV45X1' },

    /* ── 實體裝置（網頁試玩版） ── */
    { id: 'rocking-horse', cat: 'real', name: '搖搖木馬大賽', date: '2026/02', desc: '搖得越快，LED 賽道上的光點跑得越遠。', demo: true, img: 'rocking-horse', how: '左右方向鍵交替按，代替搖木馬', url: 'mini.html?g=rocking-horse' },
    { id: 'boxing', cat: 'real', name: '雙人拳擊競賽', date: '2026/07', desc: '藍隊對橘隊，跟著畫面踩踏板出左右拳。', demo: true, img: 'boxing', how: '藍隊按 A D，橘隊按左右方向鍵', url: 'mini.html?g=boxing' },
    { id: 'pedal-runner', cat: 'real', name: '腳踩競速', date: '2026/07', desc: '1 到 4 人左右交替踩踏板，踩越快跑越快。', demo: true, img: 'pedal-runner', how: '左右腳交替按，最多 4 人同時玩', url: 'mini.html?g=pedal-runner' },
    { id: 'jungle-pedal', cat: 'real', name: '雙踏板節奏賽跑', date: '2026/09', desc: '叢林主題，跟著節奏踩踏板往前衝。', demo: true, img: 'jungle-pedal', how: '葉子落到鼓上時按 F 或 J', url: 'mini.html?g=jungle-pedal' },
    { id: 'puzzle16', cat: 'real', name: '4×4 電子拼圖', date: '2026/09', desc: '每塊拼圖都有身分，放對位置就亮燈、發出聲音。', demo: true, img: 'puzzle16', how: '點兩塊拼圖互換位置', url: 'mini.html?g=puzzle16' },
    { id: 'relic-player', cat: 'real', name: '文物感應播放機', date: '2026/05', desc: '拿文物卡片刷一下，螢幕就播出它的影片。', demo: true, img: 'relic-player', how: '把文物卡片拖到感應區', url: 'mini.html?g=relic-player' },
    { id: 'touch-music', cat: 'real', name: '觸控音效樂器', date: '2026/08', desc: '12 個觸控點，摸一下就有音階、音景或煙火聲。', demo: true, img: 'touch-music', how: '點或滑過圓點，可換三種聲音', url: 'mini.html?g=touch-music' },
    { id: 'moving-lights', cat: 'real', name: '腳踏搖頭燈', date: '2026/09', desc: '8 個踏板指揮 12 台舞台燈，有合作、記憶和對戰玩法。', demo: true, img: 'moving-lights', how: '按 1 到 8 踩踏板，可切換記憶模式', url: 'mini.html?g=moving-lights' },
    { id: 'webcam-mini', cat: 'real', name: '攝影機體感小遊戲', date: '2026/10', desc: '拍手、跳躍、頭上比愛心，用一台網路攝影機就能玩。', demo: true, img: 'webcam-mini', cam: true, how: '打開攝影機用身體玩，或按按鈕', url: 'mini.html?g=webcam-mini' }
  ];
  root.WORKS = WORKS;
  if (typeof module !== 'undefined' && module.exports) module.exports = WORKS;
})(typeof window !== 'undefined' ? window : globalThis);
