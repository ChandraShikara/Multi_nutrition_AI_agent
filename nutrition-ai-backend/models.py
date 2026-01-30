from pydantic import BaseModel, Field
from typing import List


from pydantic import BaseModel
from typing import List

class UserProfile(BaseModel):
    user_id: str
    name: str
    age: int
    gender: str
    height: int
    weight: int
    activity_level: str | None = None
    goals: list[str]
    notes: list[str] = []




class FoodItem(BaseModel):
    name: str
    calories: int


class NutritionLog(BaseModel):
    user_id: str
    date: str  # YYYY-MM-DD
    foods: List[FoodItem]
