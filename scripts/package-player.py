"""Pack the built website with the offline launcher. Run after npm run build."""
import gzip
import zipfile
from pathlib import Path

root = Path(__file__).resolve().parents[1]
site = root / 'dist-player'
out = root / 'output' / 'player-edition'
out.mkdir(parents=True, exist_ok=True)
target = out / 'AKB48-Otaku-Life.zip'
staging = target.with_suffix('.zip.tmp')
readme = """AKB48 オタクの一生

Windows：先解壓縮。如已安裝 Node.js 22 或以上，雙擊 Play.cmd。結束遊戲後可關閉命令視窗。
macOS / Linux：在解壓縮後的資料夾執行 node player-server.mjs，開啟 http://127.0.0.1:4198/。

按「開始人生」後，遊戲會抽出年代、地區及家庭。較沉重健康故事由玩家在開局勾選。
想試人情往來，可在人生紀錄下方展開「人情往來與生活習慣」，查看可相約的人。送物、探訪或寫便條各有後續。出生日期及出生地在登記時揭曉。每次選擇後瀏覽器會自動保存。
人生紀錄下的「際遇與舊事」可查看當日能赴的邀約。曾在另一個場合用過的做法，有機會成為新的第三個選擇。
在「我的推し活」選本命、加推或轉推後，可寫下心情並照自己的方式應援。兩年後可重讀，工作際遇也會記住當年和誰交過班。
「我的推し活」可約身邊朋友同桌聽歌。「跟以前一起追的朋友談談」讓你在加推或轉推後逐個回應，多年後重約。
使用同一個瀏覽器及網址可接續人生。「存檔」內可匯出、匯入，亦可從同一起點再作選擇。
「翻閱我的 AKB 手帳」可按年份找公開消息、當時的選擇及後來的回憶。
出生後時間會逐月前進，遇到抉擇會等你回答。選「下一年」可以跳到下一個年份或途中較早的抉擇。
遇上握手會時，回程、工時和預算會影響你能否赴約。遊戲可離線遊玩。
"""
with zipfile.ZipFile(staging, 'w', zipfile.ZIP_DEFLATED) as z:
    z.write(site / 'index.html', 'game/index.html')
    for p in sorted((site / 'assets').iterdir()):
        if p.is_file() and p.suffix in ('.css', '.js'):
            name = 'game/assets/' + p.name
            z.write(p, name)
            if p.stat().st_size > 500_000:
                z.writestr(name + '.gz', gzip.compress(p.read_bytes(), compresslevel=6, mtime=0), zipfile.ZIP_STORED)
    z.write(root / 'scripts/player-server.mjs', 'player-server.mjs')
    z.writestr('Play.cmd', '@echo off\r\ncd /d "%~dp0"\r\nwhere node.exe >nul 2>nul\r\nif errorlevel 1 (echo Install Node.js 22 or later to play this edition. & pause & exit /b 1)\r\nnode player-server.mjs --open\r\nif errorlevel 1 pause\r\n')
    z.writestr('遊玩說明.txt', readme)
with zipfile.ZipFile(staging) as z:
    assert z.testzip() is None
staging.replace(target)
print(target)
