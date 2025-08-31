from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Dict
from fastapi.security import OAuth2PasswordRequestForm
from datetime import timedelta
from pydantic import BaseModel
import json, os
from route import router
from tradecheck import tradecheck

from auth import (
    authenticate_user,
    create_access_token,
    get_current_user,
    ACCESS_TOKEN_EXPIRE_MINUTES
)

def get_token_shares(portfolio: dict, token: str, decision: str) -> int:
    token = token.strip().lower()
    decision = decision.strip().lower()

    # Normalize portfolio keys
    for key in portfolio:
        if key.strip().lower() == token:
            token_data = portfolio[key]
            for k in token_data:
                if k.strip().lower() == decision:
                    return token_data[k]

    return 0


app = FastAPI()

class TradeData(BaseModel):
    type_S:str
    decision: str
    shares: int
    price: float

CARDS_FILE = "db/cards.json"

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load cards
async def load_cards() -> List[Dict]:
    if os.path.exists(CARDS_FILE):
        with open(CARDS_FILE, "r") as f:
            return json.load(f)
    return []

# Token route
@app.post("/token")
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    user = authenticate_user(form_data.username, form_data.password)
    if not user:
        raise HTTPException(status_code=400, detail="Incorrect username or password")

    access_token = create_access_token(
        data={"sub": user["username"]},
        expires_delta=timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    return {"access_token": access_token, "token_type": "bearer"}

# Authenticated user info
@app.get("/me")
async def read_current_user(current_user: dict = Depends(get_current_user)):
    print(current_user)
    return {
        "username": current_user["username"],
        "balance": current_user.get("balance", 0)
    }
# Get all cards
@app.get("/cards")
async def get_cards():
    return await load_cards()

# Get specific card by slug
@app.get("/{slug}")
async def get_card_by_slug(slug: str):
    cards = await load_cards()
    for card in cards:
        if card.get("slug") == slug:
            return card
    raise HTTPException(status_code=404, detail="Card not found")

# Protected trade route
@app.post("/{slug}/trade")
async def start_trade(
    slug: str,
    data: TradeData,
    current_user: dict = Depends(get_current_user)
):
    if float(current_user["balance"]) >= data.price:
        #logic
        if data.type_S == "BUY":
            print(f"Person is BUYING {data.decision} tokens !")
            trade_data = {
                "slug":slug,
                "username": current_user["username"],
                "data": data,
            }
            return tradecheck(trade_data)
        elif data.type_S == "SELL":
            print(f"Person is SELLING {data.decision} tokens!")
            
            # Get current user info
            username = current_user["username"]
            portfolio = current_user["portfolio"]
            print(portfolio,slug,data.decision)
            shares_have = get_token_shares(portfolio, slug, data.decision)
            print(shares_have)
            if shares_have < data.shares:
                raise HTTPException(status_code=404, detail="Not Enough to sell!")

            trade_data = {
                "slug": slug,
                "username": username,
                "data": data,
            }

            return tradecheck(trade_data)

        else:
            raise HTTPException(status_code=404, detail="LOL")
        

    raise HTTPException(status_code=404, detail="Card not found")

app.include_router(router)