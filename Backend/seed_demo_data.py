"""Seed 100 fictional apartments and amenities in the local demo database."""
import json
import random
import re
from decimal import Decimal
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
                'is_active': True, 'images': gallery,
            })
    assert len(records) == 100
    return records


AMENITIES = [
    'Wi-Fi', 'Kitchen', 'Private bathroom', 'Heating', 'Air conditioning',
    'TV', 'Washing machine', 'Free parking', 'Balcony', 'Sauna',
    'Dishwasher', 'Workspace', 'Elevator', 'Coffee machine', 'Microwave',
]
FINNISH_CITIES = {'Helsinki', 'Rovaniemi', 'Oulu', 'Kemi'}
WARM_CITIES = {'Mexico City', 'Valencia', 'Madrid', 'Barcelona', 'Tokyo'}
MARKER = re.compile(r'\[DEMO69-(\d{3})\]$')


def marker(title):
    match = MARKER.search(title)
    return match.group(1) if match else None


def amenity_names(record):
    rng = random.Random(marker(record['title']))
    selected = {'Wi-Fi', 'Kitchen', 'Private bathroom'}
    city = record['location']
    selected.add('Air conditioning' if city in WARM_CITIES else 'Heating')
    optional = AMENITIES[5:].copy()
    if city not in FINNISH_CITIES:
        optional.remove('Sauna')
    selected.update(rng.sample(optional, rng.randint(2, 5)))
    return selected


def main():
    from sqlalchemy import select
    from sqlalchemy.orm import selectinload
    from database import SessionLocal, engine
    from models import Accommodation, Amenity, User

    if (engine.url.get_backend_name() != 'postgresql'
            or engine.url.host not in {'localhost', '127.0.0.1'}
            or engine.url.database != 'accommodation_db'):
        raise RuntimeError('Only local PostgreSQL accommodation_db is allowed.')
    if not hasattr(Accommodation, 'images'):
        raise RuntimeError('Add the images model field and apply migrations first.')
    records = build_records()
    print('StayBooking: 100 fictional apartments, 12 destinations, 15 amenities.')
    print('Database: ' + engine.url.database)
    if input('Type DEMO to continue: ').strip() != 'DEMO':
        print('Cancelled. No changes made.')
        return
    email = input('Existing demo owner email: ').strip()
    # Authenticate using the existing backend, then write locally in one transaction.
    token = api('/api/auth/login', 'POST', {
        'email': email, 'password': getpass('Password: ')
    })['access_token']
    owner = api('/api/auth/me', token=token)
    with SessionLocal.begin() as db:
        local_owner = db.get(User, owner['id'])
        if local_owner is None or local_owner.email != owner['email']:
            raise RuntimeError('Backend owner does not match the local database.')
        existing = {}
        for item in db.scalars(select(Accommodation).options(
                selectinload(Accommodation.amenities))).all():
            key = marker(item.title)
            if key is None:
                continue
            if key in existing:
                raise RuntimeError(f'Duplicate demo marker: {key}')
            existing[key] = item
        for record in records:
            item = existing.get(marker(record['title']))
            if item is not None and item.owner_id != local_owner.id:
                raise RuntimeError('Use the original demonstration owner account.')
        catalogue = {a.name: a for a in db.scalars(select(Amenity)).all()}
        amenities_created = 0
        for name in AMENITIES:
            if name not in catalogue:
                catalogue[name] = Amenity(name=name)
                db.add(catalogue[name])
                amenities_created += 1
        db.flush()
        created = updated = skipped = 0
        for record in records:
            key = marker(record['title'])
            item = existing.get(key)
            if item is None:
                item = Accommodation(
                    owner_id=local_owner.id,
                    title=record['title'], description=record['description'],
                    location=record['location'],
                    price_per_night=Decimal(record['price_per_night']),
                    max_guests=record['max_guests'], is_active=True,
                    images=record['images'],
                    amenities=[catalogue[n] for n in sorted(amenity_names(record))],
                )
                db.add(item)
                created += 1
            else:
                # Preserve existing prices, images, ownership and bookings.
                current = {a.name for a in item.amenities}
                missing = amenity_names(record) - current
                changed = bool(missing)
                item.amenities.extend(catalogue[n] for n in sorted(missing))
                if not item.images:
                    item.images = record['images']
                    changed = True
                if changed:
                    updated += 1
                else:
                    skipped += 1
    print(f'Amenities created: {amenities_created}')
    print(f'Created: {created}\nUpdated: {updated}\nSkipped: {skipped}\nCompleted.')


if __name__ == '__main__':
    try:
        main()
    except HTTPError as exc:
        print(f'HTTP {exc.code}: {exc.read().decode(errors="replace")}')
        raise SystemExit(1)
    except (URLError, RuntimeError) as exc:
        print(f'Error: {exc}')
        raise SystemExit(1)
