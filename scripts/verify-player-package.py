"""Verify a freshly extracted player edition over its real loopback HTTP port."""
import gzip
import hashlib
import http.client
import json
from pathlib import Path
import re
import shutil
import socket
import subprocess
import tempfile
import time
import zipfile

ROOT = Path(__file__).resolve().parents[1]
PORT = 4198


def request(path, method='GET', encoding='identity'):
    conn = http.client.HTTPConnection('127.0.0.1', PORT, timeout=8)
    try:
        conn.request(method, path, headers={'Accept-Encoding': encoding})
        res = conn.getresponse()
        return res.status, {k.lower(): v for k, v in res.getheaders()}, res.read()
    finally:
        conn.close()


def check_files(folder, index):
    assert request('/')[2] == index
    js = re.search(rb'src="\./(assets/[^"]+\.js)"', index)[1].decode()
    css = re.search(rb'href="\./(assets/[^"]+\.css)"', index)[1].decode()
    for name, kind in [(js, 'javascript'), (css, 'css')]:
        expected = (folder / 'game' / name).read_bytes()
        status, headers, body = request('/' + name)
        assert status == 200 and kind in headers['content-type'] and body == expected
        status, headers, body = request('/' + name, method='HEAD')
        assert status == 200 and not body and int(headers['content-length']) == len(expected)
    expected = (folder / 'game' / js).read_bytes()
    chunks = re.findall(rb'import\([`"\']\./([\w-]+\.js)[`"\']\)', expected)
    for chunk in set(chunks):
        name = "assets/" + chunk.decode("ascii")
        status, headers, body = request("/" + name)
        assert status == 200 and "javascript" in headers["content-type"]
        assert body == (folder / "game" / name).read_bytes()
    status, headers, body = request('/' + js, encoding='gzip')
    assert status == 200 and headers['content-encoding'] == 'gzip' and gzip.decompress(body) == expected
    status, headers, body = request('/' + js, encoding='gzip;q=0')
    assert status == 200 and 'content-encoding' not in headers and body == expected
    assert request('/missing-file')[0] == 404
    return js, len(set(chunks))


def require_free_port():
    with socket.socket() as probe:
        if probe.connect_ex(('127.0.0.1', PORT)) == 0:
            raise RuntimeError('Port 4198 is already in use. Leave the existing process intact.')


def check_runtime(folder, index, args):
    require_free_port()
    process = subprocess.Popen(args, cwd=folder, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                               creationflags=getattr(subprocess, 'CREATE_NO_WINDOW', 0))
    try:
        deadline = time.monotonic() + 8
        while True:
            if process.poll() is not None:
                raise RuntimeError(process.stdout.read().decode(errors='replace'))
            try:
                if request('/')[0] != 200:
                    raise ValueError('Unexpected index response')
                break
            except OSError:
                if time.monotonic() >= deadline:
                    raise
                time.sleep(.1)
        return check_files(folder, index)
    finally:
        if process.poll() is None:
            process.terminate()
        process.wait(timeout=8)


def main():
    archive = ROOT / 'output/player-edition/AKB48-Otaku-Life.zip'
    temp_root = Path(tempfile.gettempdir()).resolve()
    folder = Path(tempfile.mkdtemp(prefix='akb-player-verify-', dir=temp_root)).resolve()
    try:
        with zipfile.ZipFile(archive) as zipped:
            zipped.extractall(folder)
        index = (folder / 'game/index.html').read_bytes()
        runtimes = [['node', 'player-server.mjs']]
        report = {'archiveSha256': hashlib.sha256(archive.read_bytes()).hexdigest(), 'port': PORT, 'runtimes': []}
        for args in runtimes:
            entry, chunks = check_runtime(folder, index, args)
            report['runtimes'].append({'runtime': args[0], 'index': 200, 'entry': entry,
                                       'script': 200, 'css': 200, 'dynamicChunks': chunks, 'headLength': True,
                                       'gzipMatches': True, 'gzipQ0Identity': True, 'missing': 404})
            print(args[0], 'PASS', flush=True)
        require_free_port()
        proof = ROOT / 'output/choice-pages-0.143/portable-http.json'
        proof.parent.mkdir(parents=True, exist_ok=True)
        proof.write_text(json.dumps(report, indent=2) + '\n', encoding='utf8')
    finally:
        assert folder.parent == temp_root and folder.name.startswith('akb-player-verify-')
        shutil.rmtree(folder)


if __name__ == '__main__':
    main()
