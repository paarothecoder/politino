import os
import json
from datetime import datetime
from fastapi import HTTPException

USER_DB_FILE = "db/users.json"
ORDER_BOOK_DB = "trade_db" 
LTP_FILE = "db/ltp.json"

def load_users():
    if not os.path.exists(USER_DB_FILE):
        raise HTTPException(status_code=404, detail="User database not found.")
    with open(USER_DB_FILE, 'r') as f:
        return json.load(f)

def save_users(users):
    with open(USER_DB_FILE, 'w') as f:
        json.dump(users, f, indent=4)

def find_user(users, username):
    for user in users:
        if user["username"] == username:
            return user
    raise HTTPException(status_code=404, detail=f"User '{username}' not found.")

def append_ltp(price: float):
    """Append latest traded price and timestamp to ltp.json"""
    ltp_data = []
    if os.path.exists(LTP_FILE):
        with open(LTP_FILE, "r") as f:
            try:
                ltp_data = json.load(f)
            except json.JSONDecodeError:
                ltp_data = []

    ltp_data.append({
        "price": price,
        "timestamp": datetime.utcnow().isoformat()
    })

    with open(LTP_FILE, "w") as f:
        json.dump(ltp_data, f, indent=4)

def match(slug: str, new_order: dict):
    orderbook_path = f"{ORDER_BOOK_DB}/{slug}.json"

    if not os.path.exists(orderbook_path):
        raise HTTPException(status_code=404, detail=f"Order book for '{slug}' not found.")

    with open(orderbook_path, 'r') as f:
        try:
            orderbook = json.load(f)
        except json.JSONDecodeError:
            raise HTTPException(status_code=500, detail="Order book is corrupted.")

    order_type = new_order["type"]  
    opposite_type = "sell" if order_type == "buy" else "buy"
    price = float(new_order["price"])
    remaining = int(new_order["shares"])
    decision = new_order.get("decision", "YES") 
    token = slug

    orderbook.setdefault(order_type, [])
    orderbook.setdefault(opposite_type, [])

    orderbook[opposite_type].sort(
        key=lambda x: float(x["price"]),
        reverse=(order_type == "sell")
    )

    matched_trades = []
    updated_opposite = []
    users = load_users()
    did_match = False

    while remaining > 0 and orderbook[opposite_type]:
        o = orderbook[opposite_type].pop(0)
        o_price = float(o["price"])
        o_shares = int(o["shares"])

        # If prices don't match, keep order
        if (order_type == "buy" and o_price > price) or (order_type == "sell" and o_price < price):
            updated_opposite.insert(0, o)
            break

        qty = min(remaining, o_shares)
        remaining -= qty
        o_shares -= qty
        did_match = True

        # Universal pool logic
        buyer = new_order["user"] if order_type == "buy" else o["user"]
        seller = o["user"] if order_type == "buy" else new_order["user"]

        buyer_data = find_user(users, buyer)
        seller_data = find_user(users, seller)

        total_cost = qty * o_price
        if order_type == "buy" and buyer_data["balance"] < total_cost:
            raise HTTPException(status_code=400, detail=f"{buyer} has insufficient balance.")

        # Update balances
        if order_type == "buy":
            buyer_data["balance"] -= total_cost
            seller_data["balance"] += total_cost
        else:
            buyer_data["balance"] += total_cost
            seller_data["balance"] -= total_cost

        # Update portfolios
        buyer_portfolio = buyer_data.setdefault("portfolio", {})
        seller_portfolio = seller_data.setdefault("portfolio", {})
        buyer_token = buyer_portfolio.setdefault(token, {})
        seller_token = seller_portfolio.setdefault(token, {})

        if order_type == "buy":
            # Buyer receives the decision token they wanted
            buyer_token[decision] = buyer_token.get(decision, 0) + qty
            sold_decision = o.get("decision", "YES")
            if seller_token.get(sold_decision, 0) < qty:
                raise HTTPException(status_code=400, detail=f"{seller} does not have enough tokens.")
            seller_token[sold_decision] -= qty

        else:
            # Seller is selling tokens: burn his decision token
            sold_decision = new_order.get("decision", "YES")
            if seller_token.get(sold_decision, 0) < qty:
                raise HTTPException(status_code=400, detail=f"{seller} does not have enough tokens.")
            seller_token[sold_decision] -= qty

            # Buyer gains the token he demanded (o carries buyer demand)
            buyer_demand = o.get("decision", "YES")
            buyer_token[buyer_demand] = buyer_token.get(buyer_demand, 0) + qty

       
        matched_trades.append({
            "buyer": buyer,
            "seller": seller,
            "shares": qty,
            "price": o_price,
            "decision": decision,
            "timestamp": datetime.utcnow().isoformat()
        })

        if o_shares > 0:
            o["shares"] = o_shares
            updated_opposite.insert(0, o)

    orderbook[opposite_type] = updated_opposite

    # Save if matches happened or leftover order remains
    if did_match:
        with open(orderbook_path, 'w') as f:
            json.dump(orderbook, f, indent=4)
        save_users(users)

        append_ltp(o_price)

    return {
        "matched_trades": matched_trades,
        "remaining_shares": remaining
    }
