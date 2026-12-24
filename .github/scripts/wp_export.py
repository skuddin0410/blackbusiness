"""Saves the article pictures that WordPress shows from other sites."""
import html, json, os, re, sys, urllib.request
out = sys.argv[1]; os.makedirs(out + '/ext', exist_ok=True); m = {}
UA = {'User-Agent': 'Mozilla/5.0 (BlackBusiness content export)'}
page = 1
while True:
    r = urllib.request.urlopen(urllib.request.Request(f'https://blackbusinessmagazine.ca/wp-json/wp/v2/posts?per_page=50&page={page}&_fields=slug,content', headers=UA), timeout=90)
    for p in json.load(r):
        for src in re.findall(r'<img[^>]*?\ssrc="([^"]+)"', p['content']['rendered']):
            u = html.unescape(src)
            if 'blackbusinessmagazine.ca' in u: continue
            try:
                q = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=90); b = q.read(); t = q.headers.get('content-type')
                n = f'{len(m)}.bin'; open(f'{out}/ext/{n}', 'wb').write(b); m[u] = {'slug': p['slug'], 'file': n, 'type': t, 'size': len(b), 'final': q.url}
            except Exception as e:
                m[u] = {'slug': p['slug'], 'error': str(e)}
            print(u, m[u])
    if page >= int(r.headers['x-wp-totalpages']): break
    page += 1
json.dump(m, open(out + '/ext.json', 'w'), indent=1)
