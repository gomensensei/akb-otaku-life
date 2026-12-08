# Canvas場景規格

使用create-game-assets工作流程；本批是使用者指定的可組合Canvas場景，採原創程式繪圖，沒有用生成bitmap代替可編輯場景，亦沒有複製原作renderer或照片像素。

- 技術：Canvas 2D，480×240不透明場景，整數矩形／線段，nearest-neighbor放大；無字型、照片或外部素材依賴。
- 鏡頭：固定正面略俯視；以舞台、家具、場館輪廓、匿名人物等分層拼接。
- 角色：按seed取衣服／膚色組合，依年齡改大小、家庭結構改照顧者數量；無真實成員臉或實名對白。
- 色系：低彩度玫紅／藍灰／米白／木色／綠色；與Tool48粉彩介面分層，事件正負文字另用可讀的綠／紅。
- 空間特徵：東蛋白色弧頂、玻璃立面及廣場；日本武道館八角形深簷、淡色立面、金色擬宝珠與北之丸公園綠帶；劇場近距離舞台、座席與柱子；LED版本與舊式舞台分開；握手會高棚展館、數個隊列與隔間。
- 場館場景均為「美術研究預覽」，不是精確平面圖、歷史事件記錄或已入場證據。照片只供構造參考，不存入遊戲。
- 日常：home / school / field / factory / desk / station / hotel / workshop。自動生活場景由目前年齡、家庭與工作選擇；場館不會無條件插入玩家歷史。
- 代表視覺目標：dome已有既有native canvas／browser輸出；後續場景需逐一檢查，不能沿用既有場景的驗收標記。
- 預算：12張480×240 derived PNG已在既有報告中記錄；H653新增日本武道館Canvas painter尚未產生PNG、contact sheet或browser檢視，需保持待預覽。runtime直接畫Canvas，不載入這些PNG。無持續frame loop，切換場景不改simulation RNG／存檔。

參考資料（2026-10-23，僅連結與文字特徵）：

1. [日建設計 東京ドーム](https://www.nikken.co.jp/ja/projects/sports/tokyo_dome.html)：屋頂、入口、廣場。
2. [AKB48 65th 東京握手會官方頁](https://www.akb48.co.jp/lp/65th-single/)：展館、列隊、隔間；不把該屆設施泛化成歷年不變規則。
3. [AKB48 20th Year官方頁](https://www.akb48.co.jp/lp/akb48_20thyear/)：劇場入口視覺。
4. [音樂ナタリー 新劇場場內照片](https://natalie.mu/music/gallery/news/602793/2479470)：舞台、座席、LED與柱體配置參考；並無照片使用授權，沒有複製照片。
5. [千代田觀光協會 日本武道館](https://visit-chiyoda.tokyo/app/spot/detail/520)：參考八角形屋頂、法隆寺夢殿意象、屋頂頂端擬宝珠及北之丸公園位置；H653只用原創Canvas幾何概括這些外觀特徵，沒有複製頁面照片。

H653場景範圍：`src/ui/scenes.ts`新增`budokan`原創程式場景；待選`budokan-20`活動會自動顯示該場景，手動場景選單亦可預覽。這是程式接線的人工檢視結果；新場景未輸出圖片、未加入contact sheet，未經瀏覽器／Canvas實際渲染驗收。

值得後續做：夜行巴士／機場、落選後返家、Goods整理、線上お話し會、生日應援協作、家庭一起看節目；須等相應生活／資格機制能運行再綁成正式場景，不先創造玩家已經參與的記錄。
