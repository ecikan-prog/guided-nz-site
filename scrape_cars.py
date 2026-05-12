import requests
from bs4 import BeautifulSoup
import json
import re
import os
import time

BASE = "https://guidednzrentals.com"
headers = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120.0"}

PAGES = [
    f"{BASE}/cars/",
    f"{BASE}/cars/?limitstart=5",
    f"{BASE}/cars/?limitstart=10",
    f"{BASE}/cars/?limitstart=15",
]

# Step 1: collect all car detail URLs in listing order
car_detail_urls = []
for page_url in PAGES:
    r = requests.get(page_url, headers=headers, timeout=15)
    soup = BeautifulSoup(r.text, "html.parser")
    for a in soup.find_all("a", string=re.compile("VIEW DETAILS", re.I)):
        href = a.get("href", "")
        if href:
            full = href if href.startswith("http") else BASE + href
            if full not in car_detail_urls:
                car_detail_urls.append(full)

print(f"Found {len(car_detail_urls)} car detail pages")

# Step 2: scrape each detail page for name, photo, booking URL, features
cars = []
os.makedirs("/home/ubuntu/car_photos", exist_ok=True)

for url in car_detail_urls:
    try:
        r = requests.get(url, headers=headers, timeout=15)
        soup = BeautifulSoup(r.text, "html.parser")
        
        # Car name
        name_el = soup.find("h2") or soup.find("h1")
        name = name_el.get_text(strip=True) if name_el else "Unknown"
        
        # Car photo - look for main car image
        photo_url = None
        # Try various image selectors
        for img_sel in [
            "div.car-image img", "div.carimage img", ".car-photo img",
            "div.item-image img", "div.car-details img", "div.car img",
            "article img", "div.content img", "img.car"
        ]:
            img = soup.select_one(img_sel)
            if img and img.get("src"):
                photo_url = img["src"]
                break
        
        # Fallback: find first large image
        if not photo_url:
            for img in soup.find_all("img"):
                src = img.get("src", "")
                if src and not any(x in src.lower() for x in ["logo", "icon", "banner", "flag", "payment", "visa", "master", "tiktok", "facebook"]):
                    # Check if it looks like a car photo
                    if any(ext in src.lower() for ext in [".jpg", ".jpeg", ".png", ".webp"]):
                        photo_url = src
                        break
        
        if photo_url and not photo_url.startswith("http"):
            photo_url = BASE + photo_url
        
        # Booking URL - look for "Book Now" or "Reserve" button
        booking_url = url  # default to detail page
        for a in soup.find_all("a"):
            text = a.get_text(strip=True).lower()
            href = a.get("href", "")
            if any(kw in text for kw in ["book now", "reserve", "book this", "rent now", "book"]) and href:
                booking_url = href if href.startswith("http") else BASE + href
                break
        
        # Features from page text
        page_text = soup.get_text()
        
        # Extract price
        price_match = re.search(r'NZD\s*[\$]?\s*([\d,]+(?:\.\d{2})?)', page_text)
        price = price_match.group(1).replace(",", "") if price_match else None
        
        # Extract seats
        seats_match = re.search(r'(\d+)\s*(?:seats?|passengers?|seater)', page_text, re.I)
        seats = seats_match.group(1) if seats_match else None
        
        # Extract features
        features = {
            "ac": bool(re.search(r'A/C|Air Cond', page_text, re.I)),
            "automatic": bool(re.search(r'Automatic', page_text, re.I)),
            "manual": bool(re.search(r'Manual', page_text, re.I)),
            "petrol": bool(re.search(r'Petrol', page_text, re.I)),
            "diesel": bool(re.search(r'Diesel', page_text, re.I)),
            "hybrid": bool(re.search(r'Hybrid', page_text, re.I)),
            "electric": bool(re.search(r'Electric', page_text, re.I)),
            "4wd": bool(re.search(r'4WD|4x4|AWD', page_text, re.I)),
        }
        
        luggage_match = re.search(r'(\d+)x?\s*Luggage', page_text, re.I)
        luggage = int(luggage_match.group(1)) if luggage_match else None
        
        year_match = re.search(r'Model Year\s*:\s*(\d{4})', page_text, re.I)
        year = year_match.group(1) if year_match else None
        
        # Category
        cat_match = re.search(r'(Standard Car|Standard SUV|Standard Van|Luxury SUV|Premium Van|Luxury Car)', page_text, re.I)
        category = cat_match.group(1) if cat_match else "Standard Car"
        
        # Download photo
        local_photo = None
        if photo_url:
            try:
                img_r = requests.get(photo_url, headers=headers, timeout=15)
                if img_r.status_code == 200:
                    ext = ".jpg"
                    if ".png" in photo_url.lower(): ext = ".png"
                    elif ".webp" in photo_url.lower(): ext = ".webp"
                    safe_name = re.sub(r'[^a-z0-9]', '-', name.lower())[:40]
                    local_photo = f"/home/ubuntu/car_photos/{safe_name}{ext}"
                    with open(local_photo, "wb") as f:
                        f.write(img_r.content)
                    print(f"  Downloaded photo: {local_photo} ({len(img_r.content)} bytes)")
            except Exception as e:
                print(f"  Photo download failed: {e}")
        
        car = {
            "name": name,
            "detail_url": url,
            "booking_url": booking_url,
            "photo_url": photo_url,
            "local_photo": local_photo,
            "price": price,
            "seats": seats,
            "luggage": luggage,
            "year": year,
            "category": category,
            "features": features,
        }
        cars.append(car)
        print(f"Scraped: {name} | price={price} | seats={seats} | photo={'yes' if photo_url else 'NO'}")
        time.sleep(0.5)
        
    except Exception as e:
        print(f"Error scraping {url}: {e}")

# Save results
with open("/home/ubuntu/cars_data.json", "w") as f:
    json.dump(cars, f, indent=2)

print(f"\nTotal cars scraped: {len(cars)}")
print("Data saved to /home/ubuntu/cars_data.json")
