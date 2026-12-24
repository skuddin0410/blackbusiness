"""Saves the public WordPress content as JSON, and the media files the repository does not have yet."""
import json, os, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor

out = sys.argv[1]
API = 'https://blackbusinessmagazine.ca/wp-json/wp/v2/'
UP = 'https://blackbusinessmagazine.ca/wp-content/uploads/'
SEED = 'apps/cms/seed-files/images'
os.makedirs(out + '/json', exist_ok=True)

def get(url, tries=4):
    for i in range(tries):
        try:
            r = urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (BlackBusiness content export)'}), timeout=90)
            return r.read(), r.headers
        except Exception as e:
            if i == tries - 1:
                raise
            time.sleep(3 * (i + 1))

data = {}
for kind in ['posts', 'pages', 'categories', 'tags', 'media']:
    items, page = [], 1
    while True:
        body, h = get(f'{API}{kind}?per_page=50&page={page}&orderby=id&order=asc')
        items += json.loads(body)
        if page >= int(h.get('x-wp-totalpages') or 1):
            break
        page += 1
    data[kind] = items
    json.dump(items, open(f'{out}/json/{kind}.json', 'w'))
    print(kind, len(items), 'of', h.get('x-wp-total'))

def media(m):
    url = m['source_url']
    if not url.startswith(UP):
        return f'other address: {url}'
    rel = urllib.parse.unquote(url[len(UP):])
    if '..' in rel or os.path.exists(f'{SEED}/{rel}'):
        return None
    try:
        body, _ = get(UP + urllib.parse.quote(rel))
    except Exception as e:
        return f'FAILED {rel}: {e}'
    if len(body) > 95_000_000:
        return f'too large {rel}'
    p = f'{out}/files/{rel}'
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'wb').write(body)
    return f'saved {rel} {len(body)}'

with ThreadPoolExecutor(4) as ex:
    for line in ex.map(media, data['media']):
        if line:
            print(line)
