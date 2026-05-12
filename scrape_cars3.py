import requests
from bs4 import BeautifulSoup
import json
import re
import os
import time
import subprocess

BASE = "https://guidednzrentals.com"
headers = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120.0"}

PAGES = [
    f"{BASE}/cars/",
    f"{BASE}/cars/?limitstart=5",
    f"{BASE}/cars/?limitstart=10",
    f"{BASE}/cars/?limitstart=15",
]

# Step 1: collect car detail URLs using correct class "vrc-car-name"
car_entries = []
for page_url in PAGES:
    r = requests.get(page_url, headers=headers, timeout=15)
    soup = BeautifulSoup(r.text, "html.parser")
    for h4 in soup.find_all("h4", class_="vrc-car-name"):
        a = h4.find("a")
        if a:
            name = a.get_text(strip=True)
            href = a.get("href", "")
            detail_url = href if href.startswith("http") else BASE + href
            car_entries.append({"name": name, "detail_url": detail_url})

print(f"Found {len(car_entries)} cars:")
for c in car_entries:
    print(f"  {c['name']}")

os.makedirs("/home/ubuntu/car_photos3", exist_ok=True)

# Step 2: scrape each detail page
cars = []
for entry in car_entries:
    name = entry["name"]
    url = entry["detail_url"]
    try:
        r = requests.get(url, headers=headers, timeout=15)
        soup = BeautifulSoup(r.text, "html.parser")
        page_text = soup.get_text()
        
        # Car photo - find the main large car image in vikrentcar plugin resources (not thumb_)
        photo_url = None
        for img in soup.find_all("img"):
            src = img.get("src", "")
            if "vikrentcar/admin/resources" in src and "thumb_" not in src:
                photo_url = src
                break
        
        # Fallback: any non-logo, non-thumb image
        if not photo_url:
            for img in soup.find_all("img"):
                src = img.get("src", "")
                skip_words = ["logo", "icon", "thumb_", "loader", "flag", "payment", "visa", "master", "tiktok", "facebook", "cropped-", "car_loader"]
                if any(x in src.lower() for x in skip_words):
                    continue
                if any(ext in src.lower() for ext in [".jpg", ".jpeg", ".png", ".webp"]):
                    photo_url = src
                    break
        
        if photo_url and not photo_url.startswith("http"):
            photo_url = BASE + photo_url
        
        # Booking URL is the detail page itself (it has the booking form with dates)
        booking_url = url
        
        # Extract price
        price_match = re.search(r'NZD\s*[\$]?\s*([\d,]+(?:\.\d{2})?)', page_text)
        price = price_match.group(1).replace(",", "") if price_match else None
        
        # Extract seats
        seats = None
        for pat in [r'seating for up to (\d+)', r'(\d+)\s*(?:Seats?|Passengers?|Seater)', r'(\d+)\s*$']:
            m = re.search(pat, page_text, re.I)
            if m:
                seats = m.group(1)
                break
        
        # Look for standalone seat count in features area (e.g. "5" next to seat icon)
        # From listing page we know the counts, so extract from feature icons
        seat_icon_match = re.search(r'(?:seats?|passengers?)\s*[:\-]?\s*(\d+)', page_text, re.I)
        if not seats and seat_icon_match:
            seats = seat_icon_match.group(1)
        
        # Extract luggage
        luggage_match = re.search(r'(\d+)x?\s*Luggage', page_text, re.I)
        luggage = int(luggage_match.group(1)) if luggage_match else None
        
        # Extract year
        year_match = re.search(r'Model Year\s*:\s*(\d{4})', page_text, re.I)
        year = year_match.group(1) if year_match else None
        
        # Category
        cat_match = re.search(r'(Standard Car|Standard SUV|Standard Van|Luxury SUV|Premium Van|Luxury Car)', page_text, re.I)
        category = cat_match.group(1).title() if cat_match else "Standard Car"
        
        # Features
        features = {
            "ac": bool(re.search(r'A/C|Air Cond', page_text, re.I)),
            "automatic": bool(re.search(r'Automatic', page_text, re.I)),
            "manual": bool(re.search(r'\bManual\b', page_text, re.I)),
            "petrol": bool(re.search(r'\bPetrol\b', page_text, re.I)),
            "diesel": bool(re.search(r'\bDiesel\b', page_text, re.I)),
            "hybrid": bool(re.search(r'\bHybrid\b', page_text, re.I)),
            "electric": bool(re.search(r'\bElectric\b', page_text, re.I)),
            "fwd": bool(re.search(r'4WD|4x4|AWD', page_text, re.I)),
        }
        
        # Download photo
        local_photo = None
        if photo_url:
            try:
                img_r = requests.get(photo_url, headers=headers, timeout=15)
                if img_r.status_code == 200 and len(img_r.content) > 5000:
                    ext = ".jpg"
                    if ".png" in photo_url.lower(): ext = ".png"
                    elif ".webp" in photo_url.lower(): ext = ".webp"
                    safe_name = re.sub(r'[^a-z0-9]', '-', name.lower())[:40]
                    local_photo = f"/home/ubuntu/car_photos3/{safe_name}{ext}"
                    with open(local_photo, "wb") as f:
                        f.write(img_r.content)
                    print(f"  Photo: {local_photo} ({len(img_r.content):,} bytes)")
                else:
                    print(f"  Photo too small ({len(img_r.content)} bytes): {photo_url}")
            except Exception as e:
                print(f"  Photo error: {e}")
        
        car = {
            "name": name,
            "detail_url": url,
            "booking_url": booking_url,
            "photo_url": photo_url,
            "local_photo": local_photo,
            "cdn_url": None,
            "price": price,
            "seats": seats,
            "luggage": luggage,
            "year": year,
            "category": category,
            "features": features,
        }
        cars.append(car)
        print(f"  -> NZD {price} | {seats} seats | {category}")
        time.sleep(0.3)
        
    except Exception as e:
        print(f"Error: {url}: {e}")

# Save results
with open("/home/ubuntu/cars_data3.json", "w") as f:
    json.dump(cars, f, indent=2)

print(f"\nTotal: {len(cars)} cars scraped")
