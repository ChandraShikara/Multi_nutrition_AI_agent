from pydantic import BaseModel
from typing import List, Optional


# ── Auth ──────────────────────────────────────
class RegisterRequest(BaseModel):
    username: str
    password: str
    email: Optional[str] = None


class LoginRequest(BaseModel):
    username: str
    password: str


# ── Profile ───────────────────────────────────
class UserProfile(BaseModel):
    user_id:        str
    name:           str
    age:            int
    gender:         str
    height:         int          # cm
    weight:         int          # kg
    activity_level: str          # sedentary | moderate | active
    goals:          List[str]
    notes:          List[str] = []


# ── Nutrition ─────────────────────────────────
class FoodLogRequest(BaseModel):
    user_id:   str
    food_name: str
    date:      Optional[str] = None   # YYYY-MM-DD; defaults to today