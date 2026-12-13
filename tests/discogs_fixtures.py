"""Responses shaped like the real Discogs API (identity and collection pages)."""

API = "https://api.discogs.com"
USERNAME = "testuser"
USER_ID = 1234
TOKEN = "test-token"


def identity(user_id: int = USER_ID, username: str = USERNAME) -> dict:
    return {
        "id": user_id,
        "username": username,
        "resource_url": f"{API}/users/{username}",
        "consumer_name": "Vinyl Library test",
    }


def release_item(
    instance_id: int,
    release_id: int,
    title: str,
    artist: str,
    notes: list[dict] | None = None,
    year: int = 1974,
    genres: list[str] | None = None,
    styles: list[str] | None = None,
    artist_id: int | None = None,
    formats: list[str] | None = None,
    format_name: str = "Vinyl",
) -> dict:
    item = {
        "id": release_id,
        "instance_id": instance_id,
        "date_added": "2018-08-27T19:31:20-07:00",
        "rating": 0,
        "folder_id": 1,
        "basic_information": {
            "id": release_id,
            "master_id": 0,
            "title": title,
            "year": year,
            "thumb": f"https://i.discogs.com/thumb-{release_id}.jpeg",
            "cover_image": f"https://i.discogs.com/cover-{release_id}.jpeg",
            "formats": [
                {
                    "name": format_name,
                    "qty": "1",
                    "descriptions": formats if formats is not None else ["LP", "Album"],
                }
            ],
            "labels": [{"name": "Some Label", "catno": "SL 1"}],
            "artists": [
                {
                    "name": artist,
                    "id": artist_id if artist_id is not None else sum(map(ord, artist)) or 1,
                    "anv": "",
                    "join": "",
                    "role": "",
                }
            ],
            "genres": genres if genres is not None else ["Jazz"],
            "styles": styles if styles is not None else ["Free Jazz"],
        },
    }
    if notes is not None:
        item["notes"] = notes
    return item


def collection_page(items: list[dict], page: int, pages: int, total: int) -> dict:
    return {
        "pagination": {"page": page, "pages": pages, "per_page": 100, "items": total},
        "releases": items,
    }


def collection_fields() -> dict:
    """The custom fields every Discogs collection has (ids 1 to 3)."""
    grades = [
        "Mint (M)",
        "Near Mint (NM or M-)",
        "Very Good Plus (VG+)",
        "Very Good (VG)",
        "Good Plus (G+)",
        "Good (G)",
        "Fair (F)",
        "Poor (P)",
    ]
    return {
        "fields": [
            {
                "id": 1,
                "name": "Media Condition",
                "type": "dropdown",
                "options": grades,
                "position": 1,
                "public": False,
            },
            {
                "id": 2,
                "name": "Sleeve Condition",
                "type": "dropdown",
                "options": ["Generic", "No Cover", *grades],
                "position": 2,
                "public": False,
            },
            {
                "id": 3,
                "name": "Notes",
                "type": "textarea",
                "lines": 3,
                "position": 3,
                "public": False,
            },
        ]
    }
