from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict
import calendar
from datetime import datetime

app = FastAPI()

# Enable CORS for React Native
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Models
class DailyPlan(BaseModel):
    day: int
    meals: List[str]
    tips: List[str]

class MonthlySchedule(BaseModel):
    month: int
    season: str
    daily_plans: List[DailyPlan]

food_schedule_db: Dict[int, Dict] = {}

# Meal & Tip Templates (3 variations per month to rotate)
AYURVEDIC_MEALS_BY_MONTH = {
    9: [
        ["Morning: Warm Kitchari", "Afternoon: Dal & Rice", "Night: Light Khichdi"],
        ["Morning: Mung Soup", "Afternoon: Vegetable Curry + Chapati", "Night: Steamed Veggies"],
        ["Morning: Ragi Porridge", "Afternoon: Brown Rice + Dal", "Night: Moong Soup"],
    ],
    10: [
        ["Morning: Ragi Malt", "Afternoon: Rice + Sambar", "Night: Moong Soup"],
        ["Morning: Buttermilk + Upma", "Afternoon: Chapati + Curry", "Night: Lemon Rice"],
        ["Morning: Vegetable Stew", "Afternoon: Dal Khichdi", "Night: Veg Soup"],
    ],
    # Add other months similarly...
}

AYURVEDIC_TIPS_BY_MONTH = {
    9: [
        ["Avoid cold drinks", "Do gentle yoga in morning"],
        ["Take evening walks", "Eat freshly cooked meals"],
        ["Avoid daytime naps", "Include ghee in diet"],
    ],
    10: [
        ["Drink herbal teas", "Eat early dinner"],
        ["Do pranayama breathing", "Avoid fried food"],
        ["Spend time in fresh air", "Include seasonal fruits"],
    ],
}

SEASONS = {
    9: "Sharad", 10: "Sharad", 11: "Hemant", 12: "Hemant",
    1: "Shishir", 2: "Shishir", 3: "Vasant", 4: "Vasant",
    5: "Grishma", 6: "Grishma", 7: "Varsha", 8: "Varsha"
}

def generate_monthly_plan(month: int) -> List[DailyPlan]:
    """Generates 30/31 days with rotated meals and tips."""
    days_in_month = calendar.monthrange(datetime.now().year, month)[1]
    meals_templates = AYURVEDIC_MEALS_BY_MONTH.get(month) or [
        ["Morning: Simple Porridge", "Afternoon: Dal Rice", "Night: Soup"],
        ["Morning: Idli + Sambar", "Afternoon: Veg Khichdi", "Night: Steamed Veggies"],
        ["Morning: Herbal Tea + Fruits", "Afternoon: Brown Rice + Dal", "Night: Lemon Rice"],
    ]
    tips_templates = AYURVEDIC_TIPS_BY_MONTH.get(month) or [
        ["Stay hydrated", "Sleep early"],
        ["Walk after meals", "Avoid junk food"],
        ["Practice pranayama", "Eat warm foods"],
    ]

    daily_plans = []
    for day in range(1, days_in_month + 1):
        meal_plan = meals_templates[(day - 1) % len(meals_templates)]
        tip_plan = tips_templates[(day - 1) % len(tips_templates)]
        daily_plans.append(DailyPlan(day=day, meals=meal_plan, tips=tip_plan))
    return daily_plans

@app.get("/")
async def root():
    return {"message": "Ayurvedic Monthly Food Schedule API is running 🚀"}

@app.get("/foodschedules/")
async def get_food_schedules():
    return list(food_schedule_db.values())

@app.post("/foodschedules/")
async def add_food_schedule(month: int, season: str = None):
    if month in food_schedule_db:
        raise HTTPException(status_code=400, detail="Schedule for this month already exists")
    detected_season = season if season else SEASONS.get(month, "Unknown")
    daily_plans = generate_monthly_plan(month)
    schedule = MonthlySchedule(month=month, season=detected_season, daily_plans=daily_plans)
    food_schedule_db[month] = schedule.dict()
    return {"message": "Monthly schedule added", "data": schedule}

@app.delete("/foodschedules/{month}")
async def delete_food_schedule(month: int):
    if month in food_schedule_db:
        del food_schedule_db[month]
        return {"message": "Monthly schedule deleted"}
    raise HTTPException(status_code=404, detail="Schedule not found")
