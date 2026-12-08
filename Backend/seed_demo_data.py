"""Seed 100 fictional apartments through the local StayBooking REST API."""
import json
import random
from getpass import getpass
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

BASE_URL = 'http://127.0.0.1:8000'
IMAGE_DIR = Path(__file__).resolve().parent.parent / 'Frontend' / 'public' / 'images'
DESTINATIONS = [
    ('Rovaniemi', 10, 75, 180), ('Kyiv', 10, 35, 95),
    ('Helsinki', 12, 85, 200), ('Mexico City', 8, 45, 130),
    ('Valencia', 8, 60, 150), ('Kemi', 6, 55, 110),
    ('Oulu', 8, 60, 140), ('Tokyo', 10, 80, 210),
    ('Madrid', 8, 70, 180), ('Barcelona', 8, 75, 190),
    ('Konotop', 6, 25, 65), ('Sumy', 6, 30, 75),
]
STYLES = [
    ('Cozy Studio', 1, 2, 'A compact space for a short city stay.'),
    ('Modern City Apartment', 2, 4, 'A contemporary apartment with a comfortable living area.'),
    ('Family Apartment', 4, 6, 'A spacious layout for families and small groups.'),
    ('Bright Loft', 2, 3, 'An open-plan apartment with a bright interior.'),
    ('Quiet Retreat', 1, 3, 'A relaxing base for exploring the destination.'),
    ('Executive Apartment', 2, 4, 'A comfortable space for work and leisure.'),
    ('Compact Apartment', 1, 2, 'A practical apartment for solo travellers or couples.'),
    ('Premium Residence', 3, 6, 'A generous living space for a longer stay.'),
]


def api(path, method='GET', payload=None, token=None):
    headers = {'Accept': 'application/json'}
    if payload is not None:
        headers['Content-Type'] = 'application/json'
    if token:
        headers['Authorization'] = f'Bearer {token}'
    request = Request(BASE_URL + path, headers=headers, method=method,
                      data=json.dumps(payload).encode('utf-8') if payload is not None else None)
    with urlopen(request, timeout=30) as response:
        return json.load(response)


def build_records():
    files = [IMAGE_DIR / f'accommodation-{i:02d}.jpg' for i in range(1, 31)]
    missing = [file.name for file in files if not file.is_file()]
    if missing:
        raise RuntimeError('Missing images: ' + ', '.join(missing))
    images = ['/images/' + file.name for file in files]
    rng = random.Random(69)
    records = []
    for city, count, low, high in DESTINATIONS:
        for number in range(1, count + 1):
            index = len(records)
            style, min_guests, max_guests, description = STYLES[(number - 1) % len(STYLES)]
            main = images[index % len(images)]
            gallery = [main] + rng.sample([p for p in images if p != main], rng.randint(2, 4))
            records.append({
                'title': f'{city} {style} [DEMO69-{index + 1:03d}]',
                'description': f'{description} Located in {city}. Fictional demonstration listing; images are illustrative.',
                'location': city,
                'price_per_night': rng.randint(low, high),
                'max_guests': rng.randint(min_guests, max_guests),
                'amenity_ids': [], 'is_active': True, 'images': gallery,
            })
    assert len(records) == 100
    return records


def main():
    records = build_records()
    print('StayBooking: 100 fictional apartments, 12 destinations.')
    print('Target: ' + BASE_URL)
    print('Ensure the running backend uses your local demonstration database, NOT a test or production database.')
    if input('Type DEMO to continue: ').strip() != 'DEMO':
        print('Cancelled. No changes made.')
        return
    email = input('Existing demo owner email: ').strip()
    token = api('/api/auth/login', 'POST', {'email': email, 'password': getpass('Password: ')})['access_token']
    owner = api('/api/auth/me', token=token)
    existing = api('/api/accommodations/')
    # Stable markers avoid duplicates even if a listing's descriptive title changes.
    markers = {item['title'].rsplit('[DEMO69-', 1)[-1] for item in existing if '[DEMO69-' in item['title']}
    created = skipped = 0
    for record in records:
        marker = record['title'].rsplit('[DEMO69-', 1)[-1]
        if marker in markers:
            skipped += 1
            continue
        result = api('/api/accommodations/', 'POST', record, token)
        if result.get('images') != record['images'] or result.get('owner_id') != owner['id']:
            raise RuntimeError('API did not return expected images or owner. Check backend before continuing.')
        markers.add(marker)
        created += 1
        print(f"Created {result['id']}: {record['title']}")
    print(f'Created: {created}\nSkipped: {skipped}\nCompleted.')


if __name__ == '__main__':
    try:
        main()
    except HTTPError as exc:
        print(f'HTTP {exc.code}: {exc.read().decode(errors="replace")}')
        raise SystemExit(1)
    except (URLError, RuntimeError) as exc:
        print(f'Error: {exc}')
        raise SystemExit(1)
