"""python3 tools/stats.py  -> public views and likes of the last 15 logged Shorts, plus the channel's subscriber count.
Reads the public youtube.com pages (no Zapier, no sign-in) and appends to stats.csv: utc_time,video_id,views,likes,title
Average % watched and subscribers per Short are NOT public; they only come from YouTube Studio exports.
Stops at the first refusal (network or bot check). Never work around one: carry on without fresh stats."""
import csv, datetime, os, re, subprocess, sys, time
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
CHANNEL = 'https://www.youtube.com/channel/UCdrUkNlzgX_5PjS4z-eBHQQ'

def get(url):
    r = subprocess.run(['curl', '-sSL', '-m', '20', '-H', 'Accept-Language: en-US,en', '-w', '\n%{http_code}', url], capture_output=True, text=True, errors='replace')
    body, _, code = r.stdout.rpartition('\n')
    if r.returncode or code != '200':
        sys.exit(f'NO STATS: {url} -> HTTP {code or "-"} {r.stderr.strip()[:160]}')
    return body

def first(pats, text):
    for p in pats:
        m = re.search(p, text)
        if m: return m.group(1)
    return ''

ids = []
for v in reversed(re.findall(r'youtube\.com/shorts/([\w-]{11})', open(os.path.join(ROOT, '_published.md')).read())):
    if v not in ids: ids.append(v)
now = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%MZ')
rows = []
for v in ids[:15]:
    t = get(f'https://www.youtube.com/shorts/{v}')
    views = first([r'"videoDetails":\{"videoId":"' + re.escape(v) + r'".*?"viewCount":"(\d+)"', r'itemprop="interactionCount" content="(\d+)"'], t)
    if not views: sys.exit(f'NO STATS: no view count on the page of {v} (bot check or changed page); nothing saved')
    likes = re.sub(r'\D', '', first([r'"likeCount":"?(\d+)', r'like this video along with ([\d,]+) other'], t))
    title = first([r'<meta name="title" content="([^"]*)"', r'<title>(.*?) - YouTube</title>'], t)
    rows.append([now, v, views, likes, title]); print(v, views, likes or '-', title); time.sleep(1)
p = os.path.join(ROOT, 'stats.csv'); new = not os.path.exists(p)
with open(p, 'a', newline='') as f:
    w = csv.writer(f)
    if new: w.writerow(['utc_time', 'video_id', 'views', 'likes', 'title'])
    w.writerows(rows)
print('subscribers:', first([r'"content":"([\d.,KM]+ subscribers?)"', r'([\d.,KM]+ subscribers?)'], get(CHANNEL)) or 'not shown')
