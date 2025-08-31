from fastapi import APIRouter
from auth import get_current_user
from fastapi import FastAPI, HTTPException, Depends
from typing import Dict
import os , json 
from datetime import datetime
router = APIRouter()


TP_FILE = "db/ltp.json"

def read_ltp():
    if os.path.exists(TP_FILE):
        with open(TP_FILE, "r") as f:
            return json.load(f)
    return {}  

@router.get("/{slug}/tp")
async def get_price(slug: str):
    data = read_ltp()

    if slug not in data or not data[slug]:
        return {
            "price": 0,
            "graph": []
        }

    slug_data = data[slug]
    formatted_data = []
    latest_price = None

    # Loop through slug-specific data
    for item in slug_data:
        timestamp = item["timestamp"].replace("Z", "")
        formatted_data.append({
            "date": datetime.fromisoformat(timestamp).strftime("%d-%b"),
            "A": item["price"],
            "dater": datetime.fromisoformat(timestamp).strftime("%b")
        })
        latest_price = item["price"]

    return {
        "price": latest_price if latest_price is not None else 0,
        "graph": formatted_data
    }

@router.get("/{slug}/portfolio")
async def get_price(slug: str, current_user: dict = Depends(get_current_user)):
    portfolio = current_user.get("portfolio", {})
    user_tokens = portfolio.get(slug, {"YES": 0, "NO": 0})
    print(user_tokens)
    return {
        "YES": user_tokens.get("yes", 0),
        "NO": user_tokens.get("no", 0)
    }
