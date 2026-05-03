import os
import pytest
import requests
from datetime import datetime, timedelta

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://sales-engine-55.preview.emergentagent.com').rstrip('/')
API = f"{BASE_URL}/api"
ADMIN_EMAIL = "admin@lichttoren.nl"
ADMIN_PASSWORD = "lichttoren2026"


@pytest.fixture(scope="module")
def s():
    return requests.Session()


@pytest.fixture(scope="module")
def token(s):
    r = s.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD}, timeout=30)
    assert r.status_code == 200, r.text
    data = r.json()
    assert "token" in data
    return data["token"]


@pytest.fixture(scope="module")
def auth_headers(token):
    return {"Authorization": f"Bearer {token}"}


# Public: menu seeded
def test_menu_seeded(s):
    r = s.get(f"{API}/menu", timeout=30)
    assert r.status_code == 200
    items = r.json()
    assert isinstance(items, list)
    assert len(items) >= 37, f"Expected >=37 menu items, got {len(items)}"
    sample = items[0]
    for f in ["id", "category", "name_nl", "name_en", "price"]:
        assert f in sample


# Public: reservation create + validation
def test_reservation_create_valid(s):
    tomorrow = (datetime.utcnow() + timedelta(days=1)).strftime("%Y-%m-%d")
    payload = {"name": "TEST_Diner", "email": "test@example.com", "phone": "0612345678",
               "date": tomorrow, "time": "19:30", "party_size": 4, "occasion": "birthday"}
    r = s.post(f"{API}/reservations", json=payload, timeout=30)
    assert r.status_code == 200, r.text
    d = r.json()
    assert d["name"] == "TEST_Diner"
    assert d["status"] == "pending"
    assert "id" in d


def test_reservation_party_size_too_small(s):
    tomorrow = (datetime.utcnow() + timedelta(days=1)).strftime("%Y-%m-%d")
    r = s.post(f"{API}/reservations", json={"name": "X", "email": "x@y.com", "phone": "1",
        "date": tomorrow, "time": "19:00", "party_size": 0}, timeout=30)
    assert r.status_code == 400


def test_reservation_party_size_too_large(s):
    tomorrow = (datetime.utcnow() + timedelta(days=1)).strftime("%Y-%m-%d")
    r = s.post(f"{API}/reservations", json={"name": "X", "email": "x@y.com", "phone": "1",
        "date": tomorrow, "time": "19:00", "party_size": 31}, timeout=30)
    assert r.status_code == 400


# Public: group inquiry
def test_group_inquiry_create(s):
    r = s.post(f"{API}/group-inquiries", json={
        "name": "TEST_Group", "email": "g@x.com", "event_type": "birthday",
        "party_size": 15, "message": "Need a private area"
    }, timeout=30)
    assert r.status_code == 200
    d = r.json()
    assert d["name"] == "TEST_Group"
    assert d["party_size"] == 15
    assert "id" in d


# Auth
def test_login_invalid(s):
    r = s.post(f"{API}/auth/login", json={"email": "wrong@x.com", "password": "bad"}, timeout=30)
    assert r.status_code == 401


def test_login_success(token):
    assert isinstance(token, str) and len(token) > 10


# Admin: reservations require auth
def test_admin_reservations_no_auth(s):
    r = s.get(f"{API}/admin/reservations", timeout=30)
    assert r.status_code == 401


def test_admin_reservations_list(s, auth_headers):
    r = s.get(f"{API}/admin/reservations", headers=auth_headers, timeout=30)
    assert r.status_code == 200
    assert isinstance(r.json(), list)


# Admin: update reservation status (create then patch)
def test_admin_update_reservation_status(s, auth_headers):
    tomorrow = (datetime.utcnow() + timedelta(days=2)).strftime("%Y-%m-%d")
    cr = s.post(f"{API}/reservations", json={"name": "TEST_StatusUpd", "email": "a@b.com",
        "phone": "1", "date": tomorrow, "time": "20:00", "party_size": 2}, timeout=30)
    assert cr.status_code == 200
    rid = cr.json()["id"]
    r = s.patch(f"{API}/admin/reservations/{rid}/status", params={"status": "confirmed"},
                headers=auth_headers, timeout=30)
    assert r.status_code == 200
    # Verify
    lst = s.get(f"{API}/admin/reservations", headers=auth_headers, timeout=30).json()
    found = [x for x in lst if x["id"] == rid]
    assert found and found[0]["status"] == "confirmed"


# Admin: group inquiries list
def test_admin_group_inquiries(s, auth_headers):
    r = s.get(f"{API}/admin/group-inquiries", headers=auth_headers, timeout=30)
    assert r.status_code == 200
    assert isinstance(r.json(), list)


# Admin: menu CRUD
def test_admin_menu_crud(s, auth_headers):
    # CREATE
    payload = {"category": "sides", "name_nl": "TEST_Item", "name_en": "TEST_Item EN",
               "description_nl": "d", "description_en": "d", "price": 9.99, "tags": ["V"], "order": 99}
    r = s.post(f"{API}/admin/menu", json=payload, headers=auth_headers, timeout=30)
    assert r.status_code == 200, r.text
    item = r.json()
    mid = item["id"]
    assert item["price"] == 9.99
    # UPDATE
    r = s.put(f"{API}/admin/menu/{mid}", json={"price": 11.5, "name_en": "TEST_Item EN2"},
              headers=auth_headers, timeout=30)
    assert r.status_code == 200
    assert r.json()["price"] == 11.5
    assert r.json()["name_en"] == "TEST_Item EN2"
    # GET to verify persistence
    items = s.get(f"{API}/menu", timeout=30).json()
    found = [x for x in items if x["id"] == mid]
    assert found and found[0]["price"] == 11.5
    # DELETE
    r = s.delete(f"{API}/admin/menu/{mid}", headers=auth_headers, timeout=30)
    assert r.status_code == 200
    # Verify gone
    items = s.get(f"{API}/menu", timeout=30).json()
    assert not any(x["id"] == mid for x in items)
