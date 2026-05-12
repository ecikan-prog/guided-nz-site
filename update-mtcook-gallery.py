import subprocess
import json

# New video CDN URL
NEW_VIDEO_URL = "https://d2xsxph8kpxj0f.cloudfront.net/310519663468633220/i2KH48TpErwsMfDuBk5mxu/mtcook-video_584357db.mp4"

# Fetch current gallery
result = subprocess.run([
    "mysql", "--batch", "--raw", "--column-names",
    "--default-character-set=utf8mb4",
    "--host", "gateway04.us-east-1.prod.aws.tidbcloud.com",
    "--port", "4000",
    "--user", "2fTS3TUYdA7yUcj.21468c055288",
    "--password=8xmp0dU24T7cj9UdgTUg",
    "--database", "i2KH48TpErwsMfDuBk5mxu",
    "--ssl-mode=REQUIRED",
    "--execute", "SELECT gallery FROM tours WHERE name LIKE '%Cook%';"
], capture_output=True, text=True)

lines = result.stdout.strip().split('\n')
gallery_json = lines[1] if len(lines) > 1 else '[]'
items = json.loads(gallery_json)

# Prepend new video at the front
new_item = {"type": "video", "url": NEW_VIDEO_URL}
# Remove any existing entry with the same URL to avoid duplicates
items = [i for i in items if i.get("url") != NEW_VIDEO_URL]
# Insert new video at position 0 (before all images) for prominence
items.insert(0, new_item)

new_gallery = json.dumps(items)
# Escape single quotes for SQL
new_gallery_escaped = new_gallery.replace("'", "\\'")

update_sql = f"UPDATE tours SET gallery = '{new_gallery_escaped}' WHERE name LIKE '%Cook%';"

update_result = subprocess.run([
    "mysql", "--batch", "--raw", "--column-names",
    "--default-character-set=utf8mb4",
    "--host", "gateway04.us-east-1.prod.aws.tidbcloud.com",
    "--port", "4000",
    "--user", "2fTS3TUYdA7yUcj.21468c055288",
    "--password=8xmp0dU24T7cj9UdgTUg",
    "--database", "i2KH48TpErwsMfDuBk5mxu",
    "--ssl-mode=REQUIRED",
    "--execute", update_sql
], capture_output=True, text=True)

print("Update stdout:", update_result.stdout)
print("Update stderr:", update_result.stderr[:200] if update_result.stderr else "none")
print(f"Gallery now has {len(items)} items, first item: {items[0]}")
