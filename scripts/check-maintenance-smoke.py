"""Exercise built BlueDino pages against the test server, never production."""
import time
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET

LOCAL_ORIGIN = "http://127.0.0.1:4313"
SITEMAP_NS = "{http://www.sitemaps.org/schemas/sitemap/0.9}"
CANONICAL = "https://bluedino.kr"

def get(route):
    request = urllib.request.Request(LOCAL_ORIGIN + route)
    with urllib.request.urlopen(request, timeout=10) as response:
        if response.geturl() != LOCAL_ORIGIN + route:
            raise AssertionError(f"Unexpected redirect for {route}: {response.geturl()}")
        return response.headers.get_content_type(), response.read()

deadline = time.monotonic() + 45
while True:
    try:
        get("/")
        break
    except (ConnectionError, TimeoutError, urllib.error.URLError):
        if time.monotonic() >= deadline:
            raise
        time.sleep(1)

for route in ("/", "/cal", "/finance", "/industry"):
    kind, body = get(route)
    assert kind == "text/html" and body, (route, kind)

kind, raw_rss = get("/rss.xml")
assert kind in {"application/rss+xml", "application/xml", "text/xml"}, kind
rss = ET.fromstring(raw_rss)
assert rss.tag == "rss", rss.tag
channel = rss.find("./channel")
assert channel is not None and channel.findtext("title"), "Missing RSS channel title"
links = [item.findtext("link") for item in channel.findall("item")]
assert 0 < len(links) <= 100, f"Unexpected RSS count: {len(links)}"
assert len(set(links)) == len(links), "Duplicate RSS links"
assert all(link and link.startswith(CANONICAL + "/") for link in links), "Unexpected RSS URL origin"

kind, raw_sitemap = get("/sitemap.xml")
assert kind in {"application/xml", "text/xml"}, kind
sitemap = ET.fromstring(raw_sitemap)
assert sitemap.tag == f"{SITEMAP_NS}urlset", sitemap.tag
locations = [entry.findtext(f"{SITEMAP_NS}loc") for entry in sitemap.findall(f"{SITEMAP_NS}url")]
assert locations and all(url and (url == CANONICAL or url.startswith(CANONICAL + "/")) for url in locations), "Unexpected sitemap URL origin"
assert len(set(locations)) == len(locations), "Duplicate sitemap URLs"
assert {CANONICAL + path for path in ("/cal", "/finance", "/industry")} <= set(locations), "Missing core sitemap routes"
print(f"Maintenance smoke test: 4 routes, {len(links)} RSS items, {len(locations)} sitemap URLs.")
