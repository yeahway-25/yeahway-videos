"""python3 tools/stats.py  -> views, likes and comments of the last 50 logged Shorts, plus the subscriber count.
Uses Google's official YouTube Data API (no Zapier) and appends to stats.csv.
The API key is a network secret of the cloud environment: header X-goog-api-key for host youtube.googleapis.com. It is
added on the way out, so it is never in this repo or visible here. Without it this prints NO STATS: carry on without
fresh numbers. Do not scrape youtube.com pages instead; they answer with a bot check (tried Dec 23, 2026).
Average % watched and subscribers per Short are not in this API; they only come from YouTube Studio exports."""
import csv, datetime, json, os, re, subprocess, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
API = 'https://youtube.googleapis.com/youtube/v3/'

def get(path):
    r = subprocess.run(['curl', '-sS', '-m', '20', API + path], capture_output=True, text=True)
    try: d = json.loads(r.stdout)
    except ValueError: sys.exit(f'NO STATS: {r.stderr.strip()[:200] or r.stdout[:200]}')
    if 'error' in d: sys.exit(f"NO STATS: {d['error'].get('code')} {d['error'].get('message', '')[:200]}")
    return d.get('items', [])

ids = []
for v in reversed(re.findall(r'youtube\.com/shorts/([\w-]{11})', open(os.path.join(ROOT, '_published.md')).read())):
    if v not in ids: ids.append(v)
items = get('videos?part=snippet,statistics&id=' + ','.join(ids[:50]))
chan = get('channels?part=statistics&id=UCdrUkNlzgX_5PjS4z-eBHQQ')
if not items or not chan: sys.exit('NO STATS: empty answer')
now = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%MZ')
p = os.path.join(ROOT, 'stats.csv'); new = not os.path.exists(p)
with open(p, 'a', newline='') as f:
    w = csv.writer(f)
    if new: w.writerow(['utc_time', 'video_id', 'published', 'views', 'likes', 'comments', 'title'])
    for i in items:
        s, n = i['statistics'], i['snippet']
        row = [now, i['id'], n['publishedAt'], s.get('viewCount', ''), s.get('likeCount', ''), s.get('commentCount', ''), n['title']]
        w.writerow(row); print(*row[1:], sep=' | ')
print('subscribers:', chan[0]['statistics'].get('subscriberCount'))
