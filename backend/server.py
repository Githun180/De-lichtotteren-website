from fastapi import FastAPI, APIRouter, HTTPException, Depends, Header
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os, logging, uuid, jwt, bcrypt
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
from datetime import datetime, timezone, timedelta

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

JWT_SECRET = os.environ.get('JWT_SECRET', 'lichttoren-secret-key-change-me')
ADMIN_EMAIL = os.environ.get('ADMIN_EMAIL', 'admin@lichttoren.nl')
ADMIN_PASSWORD = os.environ.get('ADMIN_PASSWORD', 'lichttoren2026')

app = FastAPI(title="Grand Café de Lichttoren API")
api_router = APIRouter(prefix="/api")

# ======== Models ========
class Reservation(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: str
    phone: str
    date: str  # YYYY-MM-DD
    time: str  # HH:MM
    party_size: int
    occasion: Optional[str] = None
    requests: Optional[str] = None
    status: str = "pending"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class ReservationCreate(BaseModel):
    name: str
    email: str
    phone: str
    date: str
    time: str
    party_size: int
    occasion: Optional[str] = None
    requests: Optional[str] = None

class MenuItem(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    category: str  # lunch_classics, flatbreads, burgers, salads, grill, steaks, sides, kids, three_course
    name_nl: str
    name_en: str
    description_nl: Optional[str] = ""
    description_en: Optional[str] = ""
    price: float
    tags: List[str] = []  # e.g. ["V"], ["VG"]
    order: int = 0
    active: bool = True

class MenuItemCreate(BaseModel):
    category: str
    name_nl: str
    name_en: str
    description_nl: Optional[str] = ""
    description_en: Optional[str] = ""
    price: float
    tags: List[str] = []
    order: int = 0
    active: bool = True

class MenuItemUpdate(BaseModel):
    category: Optional[str] = None
    name_nl: Optional[str] = None
    name_en: Optional[str] = None
    description_nl: Optional[str] = None
    description_en: Optional[str] = None
    price: Optional[float] = None
    tags: Optional[List[str]] = None
    order: Optional[int] = None
    active: Optional[bool] = None

class GroupInquiry(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: str
    phone: Optional[str] = ""
    event_type: str
    party_size: int
    preferred_date: Optional[str] = ""
    message: str
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class GroupInquiryCreate(BaseModel):
    name: str
    email: str
    phone: Optional[str] = ""
    event_type: str
    party_size: int
    preferred_date: Optional[str] = ""
    message: str

class LoginRequest(BaseModel):
    email: str
    password: str

# ======== Auth ========
def create_token(email: str) -> str:
    payload = {"email": email, "exp": datetime.now(timezone.utc) + timedelta(days=7)}
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")

async def verify_admin(authorization: Optional[str] = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(401, "Missing or invalid auth header")
    token = authorization.split(" ", 1)[1]
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
        if payload.get("email") != ADMIN_EMAIL:
            raise HTTPException(401, "Unauthorized")
        return payload["email"]
    except jwt.PyJWTError:
        raise HTTPException(401, "Invalid token")

# ======== Mock email ========
def send_confirmation_email(reservation: dict):
    """MOCKED email sending — logs to console. Replace with Resend/SendGrid integration."""
    logger.info(
        f"[MOCKED EMAIL] Reservation confirmation -> {reservation['email']} | "
        f"{reservation['name']} | {reservation['date']} {reservation['time']} | "
        f"Party of {reservation['party_size']}"
    )

# ======== Routes: Public ========
@api_router.get("/")
async def root():
    return {"message": "Grand Café de Lichttoren API"}

@api_router.post("/reservations", response_model=Reservation)
async def create_reservation(payload: ReservationCreate):
    if payload.party_size < 1 or payload.party_size > 30:
        raise HTTPException(400, "Party size must be between 1 and 30")
    res = Reservation(**payload.model_dump())
    doc = res.model_dump()
    await db.reservations.insert_one(doc.copy())
    send_confirmation_email(doc)
    return res

@api_router.get("/menu", response_model=List[MenuItem])
async def list_menu(category: Optional[str] = None, active_only: bool = True):
    query = {}
    if category:
        query["category"] = category
    if active_only:
        query["active"] = True
    items = await db.menu.find(query, {"_id": 0}).sort([("category", 1), ("order", 1)]).to_list(500)
    return items

@api_router.post("/group-inquiries", response_model=GroupInquiry)
async def create_group_inquiry(payload: GroupInquiryCreate):
    inq = GroupInquiry(**payload.model_dump())
    await db.group_inquiries.insert_one(inq.model_dump())
    logger.info(f"[MOCKED EMAIL] Group inquiry -> {inq.email} | {inq.event_type} | {inq.party_size} guests")
    return inq

# ======== Routes: Admin ========
@api_router.post("/auth/login")
async def login(payload: LoginRequest):
    if payload.email != ADMIN_EMAIL or payload.password != ADMIN_PASSWORD:
        raise HTTPException(401, "Invalid credentials")
    return {"token": create_token(payload.email), "email": payload.email}

@api_router.get("/admin/reservations", response_model=List[Reservation])
async def admin_list_reservations(_: str = Depends(verify_admin)):
    items = await db.reservations.find({}, {"_id": 0}).sort([("date", -1), ("time", -1)]).to_list(1000)
    return items

@api_router.patch("/admin/reservations/{rid}/status")
async def admin_update_reservation(rid: str, status: str, _: str = Depends(verify_admin)):
    if status not in ("pending", "confirmed", "cancelled"):
        raise HTTPException(400, "Invalid status")
    r = await db.reservations.update_one({"id": rid}, {"$set": {"status": status}})
    if r.matched_count == 0:
        raise HTTPException(404, "Not found")
    return {"ok": True}

@api_router.get("/admin/group-inquiries", response_model=List[GroupInquiry])
async def admin_list_inquiries(_: str = Depends(verify_admin)):
    items = await db.group_inquiries.find({}, {"_id": 0}).sort([("created_at", -1)]).to_list(1000)
    return items

@api_router.post("/admin/menu", response_model=MenuItem)
async def admin_create_menu(payload: MenuItemCreate, _: str = Depends(verify_admin)):
    item = MenuItem(**payload.model_dump())
    await db.menu.insert_one(item.model_dump())
    return item

@api_router.put("/admin/menu/{mid}", response_model=MenuItem)
async def admin_update_menu(mid: str, payload: MenuItemUpdate, _: str = Depends(verify_admin)):
    update = {k: v for k, v in payload.model_dump().items() if v is not None}
    if not update:
        raise HTTPException(400, "Nothing to update")
    await db.menu.update_one({"id": mid}, {"$set": update})
    doc = await db.menu.find_one({"id": mid}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Not found")
    return doc

@api_router.delete("/admin/menu/{mid}")
async def admin_delete_menu(mid: str, _: str = Depends(verify_admin)):
    r = await db.menu.delete_one({"id": mid})
    if r.deleted_count == 0:
        raise HTTPException(404, "Not found")
    return {"ok": True}

# ======== Seed ========
SEED_MENU = [
    # Lunch Classics
    ("lunch_classics", "Tomaten-crèmesoep", "Tomato cream soup", "gehaktballetjes / zuurdesembrood", "meatballs / sourdough", 10.5, [], 1),
    ("lunch_classics", "Rundvleeskroketten", "Beef croquettes", "mosterd / zuurdesembrood", "mustard / sourdough", 15.5, [], 2),
    ("lunch_classics", "Lichttoren Uitsmijter", "Lichttoren Uitsmijter", "gebakken ei / bacon / ham / champignons / zuurdesembrood", "fried egg / bacon / ham / mushrooms / sourdough", 16.5, [], 3),
    ("lunch_classics", "Klassieke Steak Tartaar", "Classic Steak Tartare", "eigeel / augurk / kappertjes / friet / salade", "egg yolk / pickles / capers / fries / salad", 18.5, [], 4),
    # Flatbreads
    ("flatbreads", "Mortadella", "Mortadella", "truffel champignons / pistache / mozzarella", "truffle mushrooms / pistachio / mozzarella", 13.5, [], 1),
    ("flatbreads", "Prosciutto", "Prosciutto", "Parmezaan / rode pesto / rucola", "Parmesan / red pesto / rocket", 13.5, [], 2),
    ("flatbreads", "Gemarineerde Courgette", "Marinated Zucchini", "artisjok / aubergine / tomaten", "artichoke / aubergine / tomato", 12.5, ["VG"], 3),
    ("flatbreads", "Carpaccio", "Carpaccio", "truffelmayonaise / pijnboompitten / Parmezaan", "truffle mayo / pine nuts / Parmesan", 15.5, [], 4),
    ("flatbreads", "Gegrilde Biefstuk", "Grilled Steak", "mierikswortelroom / rucola / gekarameliseerde uien", "horseradish cream / rocket / caramelised onions", 15.5, [], 5),
    ("flatbreads", "Gerookte Zalm", "Smoked Salmon", "crème fraîche / rucola / artisjok", "crème fraîche / rocket / artichoke", 14.5, [], 6),
    # Burgers
    ("burgers", "Lichttoren Burger", "Lichttoren Burger", "200g Angus beef / American cheese / gekarameliseerde uien / burgersaus", "200g Angus beef / American cheese / caramelised onions / burger sauce", 21.5, [], 1),
    ("burgers", "Krokante Kip Burger", "Crispy Chicken Burger", "caesar mayo / gegrilde padron", "caesar mayo / grilled padron", 21.5, [], 2),
    ("burgers", "Lichttoren Vegan Burger", "Lichttoren Vegan Burger", "oesterzwamburger / vegan cheddar / gekarameliseerde uien / aïoli", "oyster mushroom patty / vegan cheddar / caramelised onions / aioli", 21.5, ["VG"], 3),
    # Salads
    ("salads", "Gamba Salade", "Prawn Salad", "groene dressing / avocado", "green dressing / avocado", 18.5, [], 1),
    ("salads", "Steak Salade", "Steak Salad", "chili-knoflook dressing / geroosterde paprika", "chili-garlic dressing / roasted pepper", 18.5, [], 2),
    ("salads", "Falafel Salade", "Falafel Salad", "yoghurtdressing / gegrilde groenten", "yoghurt dressing / grilled vegetables", 16.5, ["VG"], 3),
    # Grill
    ("grill", "Gegrilde Kip", "Grilled Chicken", "truffeljus / aardappelpuree / gegrilde prei", "truffle jus / potato mash / grilled leek", 22.95, [], 1),
    ("grill", "Heilbotfilet", "Halibut Filet", "tomatenstoof / olijven / kappertjes", "tomato stew / olives / capers", 23.95, [], 2),
    ("grill", "Eendenborst", "Duck Breast", "sinaasappeljus / pompoen / oesterzwam", "orange jus / pumpkin / oyster mushroom", 23.95, [], 3),
    ("grill", "Lamsbout", "Lamb Rump", "geroosterde wortel / ui / rozemarijnjus", "roasted carrot / onion / rosemary jus", 24.95, [], 4),
    ("grill", "Gegrilde Aubergine", "Grilled Aubergine", "pompoen hummus / kikkererwtenstoof / kruidenolie", "pumpkin hummus / chickpea stew / herb oil", 21.95, ["VG"], 5),
    # Sides
    ("sides", "Friet", "Fries", "met mayonaise", "with mayonnaise", 4.5, ["V"], 1),
    ("sides", "Versgebakken Flatbread", "Fresh Flatbread", "met truffelmayonaise", "with truffle mayo", 5.5, ["V"], 2),
    ("sides", "Frisse Salade", "Fresh Salad", "Franse vinaigrette / croutons", "French vinaigrette / croutons", 5.5, ["VG"], 3),
    # Kids
    ("kids", "Tomaten-crèmesoep", "Tomato cream soup", "geserveerd met brood", "served with bread", 6.5, [], 1),
    ("kids", "Tosti", "Toastie", "met ham en kaas", "with ham and cheese", 6.5, [], 2),
    ("kids", "Kids Flatbread", "Kids Flatbread", "tomatensaus / mozzarella", "tomato sauce / mozzarella", 7.5, ["V"], 3),
    ("kids", "Kroket met Friet", "Croquette with Fries", "", "", 7.5, [], 4),
    ("kids", "Kipnuggets met Friet", "Chicken Nuggets with Fries", "", "", 7.5, [], 5),
    # 3-course choice
    ("three_course", "Tuna Tataki (voorgerecht)", "Tuna Tataki (starter)", "ponzu / sesam / komkommer", "ponzu / sesame / cucumber", 0, [], 1),
    ("three_course", "Carpaccio (voorgerecht)", "Carpaccio (starter)", "truffel / Parmezaan / rucola / pijnboompitten", "truffle / Parmesan / rocket / pine nuts", 0, [], 2),
    ("three_course", "Falafel (voorgerecht)", "Falafel (starter)", "hummus / geroosterde paprika / harissa", "hummus / roasted pepper / harissa", 0, ["VG"], 3),
    ("three_course", "Truffel Kip (hoofd)", "Truffle Chicken (main)", "aardappel / champignons / prei", "potato / mushrooms / leek", 0, [], 4),
    ("three_course", "Gegrilde Heilbot Filet (hoofd)", "Grilled Halibut Filet (main)", "parelgerstrisotto / gemarineerde tomaten", "pearl barley risotto / marinated tomato", 0, [], 5),
    ("three_course", "Flat Iron Steak 200g (hoofd)", "Flat Iron Steak 200g (main)", "Uruguayan Grainfed", "Uruguayan grain-fed", 0, [], 6),
    ("three_course", "Aubergine Parmigiana (hoofd)", "Aubergine Parmigiana (main)", "geroosterde tomatensaus / Parmezaan", "roasted tomato sauce / Parmesan", 0, ["V"], 7),
    ("three_course", "Snickers Taart (dessert)", "Snickers Tart (dessert)", "karamel / biscuit / pinda's", "caramel / biscuit / peanuts", 0, [], 8),
]

@app.on_event("startup")
async def seed_data():
    count = await db.menu.count_documents({})
    if count == 0:
        docs = []
        for cat, n_nl, n_en, d_nl, d_en, price, tags, order in SEED_MENU:
            docs.append(MenuItem(category=cat, name_nl=n_nl, name_en=n_en,
                                 description_nl=d_nl, description_en=d_en,
                                 price=price, tags=tags, order=order).model_dump())
        await db.menu.insert_many(docs)
        logger.info(f"Seeded {len(docs)} menu items")

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
