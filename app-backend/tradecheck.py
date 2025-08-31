import os
import json
from datetime import datetime
from exchange import match

def tradecheck(trade_data):
    filename = f"trade_db/{trade_data['slug']}.json"
    user_data = trade_data["data"]
    username = trade_data["username"]
    order_type = user_data.type_S.lower()
    price = float(user_data.price)
    shares = int(user_data.shares)
    decision = user_data.decision.lower()

    new_order = {
        "user": username,
        "type": order_type,
        "price": price,
        "shares": shares,
        "decision": decision,
        "timestamp": datetime.utcnow().isoformat()
    }

    # Ensure file exists
    if not os.path.exists(filename):
        os.makedirs(os.path.dirname(filename), exist_ok=True)
        with open(filename, 'w') as f:
            json.dump({"buy": [], "sell": []}, f, indent=4)
    with open(filename, 'r') as f:
        try:
            orderbook = json.load(f)
        except json.JSONDecodeError:
            orderbook = {"buy": [], "sell": []}
    orderbook.setdefault(order_type, []).append(new_order)
    with open(filename, 'w') as f:
        json.dump(orderbook, f, indent=4)

    result = match(trade_data["slug"], new_order)

    return {
        "status": "success",
        "matched_trades": result["matched_trades"],
        "remaining_shares": result["remaining_shares"]
    }
