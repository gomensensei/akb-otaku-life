import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const today = '2026-11-22';
const report = 'docs/research/akb-2007-regional-tv-mbs-diary-runtime-slice-h684.md';
const manifest = 'data/research/2026-10-25-member-chronology/runtime-vertical-slice-h684.json';
const matrix = 'config/qa/playable-slice-matrix.json';

const blocks = new Map([
  ['README.md', `# 最新切片：H684｜2007地方電視預告與一位觀眾的翌晨日記（程式已接線；未實玩驗收）

H683 growth-0.34／moments v24已有首次全國巡演日程比較；地方電視《AKB48物語 Vol.2》的MBS預告及一位觀眾翌晨個人日記尚未形成可選遭遇 → 重開既有AKB15-S315／S559／S560、C503／C548及2個group-event，新增2張日期卡和核對、嘗試留意、翌晨讀日記等可略過選擇；不把13站預定表當實播，不推定收訊或完整收看 → 三個原頁本輪直接開啟；中央來源／主張／事件仍為2,181／2,303／1,639，本輪新列0／0／0／0／0；1個觀眾事件標記runtime接線未驗，排程事件留research-only → growth-0.34凍結於engine-v34／akb-life-v34，現行package／engine 0.35、moments v25、members v24、schema1；只完成靜態核對，未跑遊戲、存檔或測試，runtime_verified=false。完整事件／人年分母unknown，整體百分比null。

詳見[H684研究報告](${report})、[manifest](${manifest})、[驗收矩陣](${matrix})及[最新交接](CODEX_HANDOFF.md)。Sony保存的13個地區排程仍是原始發布日期與實際播出未明的研究資料；可玩卡片只按同期個人日記的已知日期觸發。

`],
  ['PROGRESS.md', `# 最新進度 H684｜2007地方電視遭遇與個人日記（已接線；未實玩驗收）

**基線 → 本輪新增 → 實際核對 → 下一入口：** H683 package／engine 0.34、moments v24可暫存2007首巡日期；Sony地方節目表及一位觀眾的1月27／28日同期日記尚未接入生活遭遇 → 3來源重開、沿用C503／C548與2個group-event，不添來源／主張／事件／成員事件／人年；新增2張日記日期卡、三種明確選擇和跨日記憶回響 → 3/3原頁直接開啟，source／claim／event總數2,181／2,303／1,639；1個觀眾事件標runtime接線未驗，官方排程仍research-only；資料JSON／日期／分支／版本為靜態巡讀，未實玩、未測存檔 → 下一切片先從既有研究挑最多2–3個候選family，以足夠來源選一個最補缺的入口；完整事件及member-year分母unknown，整體完成率null。

- **已完成：** ${report}；manifest ${manifest}；H684 QA矩陣6項接線、0項runtime verified。更新來源檢索日期與既有事件註記；原始13地區節目表未改作當年玩家可知內容。
- **工程版本：** growth-0.34已封存至src/sim/engine-v34.ts／src/sim/akb-life-v34.ts，固定moments v24；目前package／engine 0.35，moments v25、members v24、save schema1。engine/save/UI靜態路由含.34至.13及既有舊路徑。
- **增量：** source／claim／group-event／member-event／member-year = 0／0／0／0／0；reopened sources 3；moments +2；觀眾event接線標記 +1；排程event維持research-only。總表2,181／2,303／1,639不變。
- **證據／驗證：** Sony排程及兩篇同期日記原頁3/3本輪重開；只做JSON／source／engine route靜態核對。沒有跑validator、build、typecheck、測試、browser、gameplay或save/replay。
- **待做：** 6條H684準則雖已標程式接線，0條實玩驗證。全史事件與成員年度工作分母仍未知，不報整體百分比。H684備份保留於output/r15/backups/H684-2026-11-22-prewrite/。
- **下一步：** 進入H685，候選池限2–3個中央已研究題材，先看單曲、現場／劇場、媒體三者中有來源且有不同玩家取捨者；不為湊「每人每年」硬造人名事件。

`],
  ['TASKS.md', `# H684｜地方電視預告與一位觀眾日記（程式已接線；未實玩驗收）

- [x] 直開Sony媒體排程及2007-01-27／01-28同一作者同期日記；重用S315／S559／S560、C503／C548與現有兩個group-event。
- [x] 新增2張由個人日記日期錨定的runtime moments；玩家可核對家庭／地方時段、在個人接收與生活允許下嘗試留意、翌晨讀單一作者日記，或一般記標題／略過。
- [x] 分開archive schedule與個人期待；保留13個區域排程、MBS原記28:25–28:50及可能停播／改時警告；排程event留research-only，未知頁面公開日／as-run不移入遊戲時間線。
- [x] 未新增source／claim／group-event／member-event／member-year；現有總數2,181／2,303／1,639。更新1個個人觀眾event的playability註記；不增任何成員人年。
- [x] 凍結growth-0.34與moments v24；目前package／engine .35、moments v25、members v24、schema1，保留.34至.13與原舊版分支。
- [x] 新增H684研究報告／manifest／QA矩陣／來源註記及版本封存腳本；更新README、PROGRESS、handoffs、source inventory與QA摘要。
- [ ] 不跑validator、typecheck、build、test、browser、gameplay、save/replay；6條接線準則、0條實玩驗收。待獲明確測試要求再驗。
- [ ] H685候選限2–3個既有研究family，選出一項完成資料界線與玩法入口；全史／人年分母仍unknown，整體百分比null。

`],
  ['CODEX_HANDOFF.md', `# 最新交接：H684｜2007地方電視與一位觀眾的個人日記（未實玩驗收）

## 基線 → 新增 → 靜態檢視 → 下一入口

H683 growth-0.34／moments v24可比較2007首巡日期；《AKB48物語 Vol.2》MBS預告及翌晨個人日記尚未接成生活選擇 → 直接重開S315／S559／S560、沿用C503／C548及兩個既有group-event，新增2007-01-27及01-28兩卡、核對時段／家庭安排、嘗試留意、翌晨讀一篇網誌等可跳過路徑；不證播出、接收、完整觀看或地域粉絲模式 → 凍結growth-0.34至engine-v34.ts／akb-life-v34.ts，目前package／engine .35、moments v25、members v24、schema1；3/3來源原頁已直開，source/event／handler／memory／version路由只作靜態核讀，無遊戲驗收。完整事件及人年母數unknown，overall=null。

- **資料增量：** 2,181 sources／2,303 claims／1,639 events；本輪新增0／0／0／0／0（source／claim／group event／member event／member year），重開3來源；新增2 runtime moments；只更新既有一條個人觀眾event的playability。13站archive排程event繼續research-only。
- **史實界線：** Sony頁列13個地方時段；MBS寫1/27 28:25–28:50（翌日04:25–04:50 JST），頁面原始發布／更新日與實際播出未知。同期一篇1/27日記稱MBS當晚預定播放並說大阪巡演安排難但無原因；1/28同作者提及夏まゆみ。此為一個作者資料，不是AKB成員發言、調查或所有地方粉絲共同反應。
- **玩法：** check安排1小時；watch attempt 2小時、最低體力35；翌晨讀日記1小時。費時、能量與interest增幅為遊戲假設，不是實際播出時長／收視率。海外、未成年、輪班、工作及家庭提示不鎖人生身份；保留普通note／ignore。若曾比較大阪巡演日，只並置作者無原因的日程困難，不推導相同原因。
- **矩陣：** H684 6 wired／0 runtime verified。3/3來源本輪直接開啟；來源/event JSON及handler、日期、回憶、dispatcher、save allowlist只靜態檢視。未跑validator、build、tests、browser、gameplay、save/replay。
- **備份與檔案：** H684 prewrite backup：output/r15/backups/H684-2026-11-22-prewrite/；研究稿：${report}；manifest：${manifest}；source annotation：scripts/annotate-h684-regional-tv.mjs；version freeze/bump：scripts/freeze-and-bump-h684.mjs。
- **下一步：** H685先比對2–3個現有研究題材，挑有可核來源、玩家生活取捨鮮明的一項。成員沒有個人公開工作時沿用團體資料，不補造人年事件。

`],
  ['DEBUG_HANDOFF.md', `# H684 debug handoff｜Regional TV diary wired; unverified

- Current package/engine is 0.35.0 / growth-0.35.0. engine-v34.ts / akb-life-v34.ts freeze growth-0.34.0 and moments v24; active life and UI use moments v25; members remain v24. Save schema is 1. Dispatcher/decoder now retains growth-0.34 through .13 plus established legacy routes.
- H684 reuses AKB15-S315/S559/S560 and C503/C548; the current Sony schedule remains research-only because original publication/update and as-run status are unknown. The separately dated single-viewer diary event is tagged runtime_code_wired_unverified.
- Two new moments are anchored to the diarist's 2007-01-27 18:17 and 2007-01-28 11:14 JST entries. S315 lists MBS as Jan 27 28:25–28:50; preserve the over-24-hour slot notation and treat it as the next day's 04:25–04:50 civil time. Do not infer MBS reception, complete viewing, airing or a member appearance.
- Central counts unchanged: 2,181 sources / 2,303 claims / 1,639 group events; no member event/year additions. H684 matrix = 6 wired / 0 runtime verified. Overall completion stays null because the full event/member-year denominator is unknown.
- Only static source/data/date/choice/memory/dispatcher inspection was done. No validator, build, test, browser, gameplay, save or replay was run. Do not describe this slice as runtime-tested.
- Continue from ${report} and H684 manifest/matrix. Backup: output/r15/backups/H684-2026-11-22-prewrite/.

`],
  ['SOURCE_INVENTORY.md', `# H684｜地方電視與單一觀眾日記來源重用

- H684重開AKB15-S315／S559／S560；source／claim／group-event／member-event／member-year新增均為0／0／0／0／0。中央總數仍為2,181／2,303／1,639。
- Sony Music現存媒體頁列《AKB48物語 Vol.2》13個區域時段，MBS標記1月27日28:25–28:50並保留可能停播／改時警告。原始頁面發布時間和實播狀態未知，因此schedule event保持research-only。1月27和28日兩篇日記只代表同一位作者的預告與翌晨個人反應。
- 玩家runtime使用同期日記日期，記錄核對／嘗試／閱讀等虛構選擇，不代表收訊、完整看畢、地域可用性或成員回應。詳見[H684研究報告](${report})、[manifest](${manifest})與[QA矩陣](${matrix})。

`],
  ['QA_REPORT.md', `# 最新runtime切片狀態：H684（growth-0.35；尚未實玩驗收）

H684有6條驗收準則：6條標記程式接線、0條runtime verified；3/3來源原頁本輪直接開啟。只完成資料／日期／handler／回憶／版本路由靜態檢視，未跑研究validator、typecheck、build、tests、browser、gameplay、save/replay。不能稱為遊戲通過或存檔相容性已實測。Sony地方排程event維持research-only；一位觀眾日記event只標runtime接線未驗。

詳見[H684研究報告](${report})、[manifest](${manifest})及[可玩切片矩陣](${matrix})。完整事件／成員人年分母未知，整體完成率null。

`],
]);

for (const [relative, block] of blocks) {
  const file = path.join(root, relative);
  let old = fs.readFileSync(file, 'utf8');
  if (old.startsWith('# 最新切片：H684') || old.startsWith('# 最新進度 H684') || old.startsWith('# H684｜') || old.startsWith('# 最新交接：H684') || old.startsWith('# H684 debug handoff') || old.startsWith('# H684｜') || old.startsWith('# 最新runtime切片狀態：H684')) continue;
  const firstH683 = old.match(/^# .*H683.*$/m);
  if (!firstH683) throw new Error(`${relative}: could not find the previous H683 top section`);
  old = old.replace(firstH683[0], `# 上一切片 H683（保留歷史記錄）`);
  fs.writeFileSync(file, block + old, 'utf8');
}

console.log(JSON.stringify({ updated: [...blocks.keys()], report, manifest, matrix }, null, 2));
