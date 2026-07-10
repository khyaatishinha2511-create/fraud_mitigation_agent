"""
database.py
-----------
Mock order database for fraud-risk evaluation demos.

Contains sample orders with varying risk profiles and a helper
function that an AI agent can call to retrieve order details by ID.
"""

MOCK_ORDERS: dict[str, dict] = {
    "ORDER_9921": {
        "order_id": "ORDER_9921",
        "customer_name": "Alex Monroe",
        "email": "alex.monroe@example.com",
        "shipping_country": "US",
        "ip_country": "UA",
        "account_age_days": 2,
        "historical_chargebacks": 0,
        "order_total_usd": 489.99,
        "items": ["Laptop Stand", "Wireless Mouse", "USB-C Hub"],
        "risk_label": "high",
        "risk_reasons": [
            "Shipping country (US) does not match IP country (UA)",
            "Account age is only 2 days — well below the 30-day trust threshold",
        ],
    },
    "ORDER_9922": {
        "order_id": "ORDER_9922",
        "customer_name": "Priya Sharma",
        "email": "priya.sharma@example.com",
        "shipping_country": "IN",
        "ip_country": "IN",
        "account_age_days": 450,
        "historical_chargebacks": 0,
        "order_total_usd": 64.50,
        "items": ["Cotton T-Shirt", "Notebook Set"],
        "risk_label": "low",
        "risk_reasons": [],
    },
    "ORDER_9923": {
        "order_id": "ORDER_9923",
        "customer_name": "Jordan Blake",
        "email": "jordan.blake@example.com",
        "shipping_country": "US",
        "ip_country": "US",
        "account_age_days": 120,
        "historical_chargebacks": 3,
        "order_total_usd": 1249.00,
        "items": ["4K Monitor", "Mechanical Keyboard"],
        "risk_label": "high",
        "risk_reasons": [
            "Customer has 3 historical chargebacks — exceeds the safe threshold of 1",
        ],
    },
}


def fetch_order_details(order_id: str) -> dict:
    """Retrieve the full details of an order from the mock database.

    This function is designed to be called by an AI agent that needs
    to inspect an order's attributes (shipping country, IP country,
    account age, chargeback history, etc.) in order to assess fraud risk.

    Args:
        order_id: The unique identifier for the order, e.g. "ORDER_9921".

    Returns:
        A dictionary containing all order fields (customer info, risk
        label, risk reasons, etc.) when the order exists, **or** an
        error dictionary of the form::

            {"error": "Order '<order_id>' not found in the database."}

        when the requested order ID does not match any record.
    """
    order = MOCK_ORDERS.get(order_id)
    if order is not None:
        return order
    return {"error": f"Order '{order_id}' not found in the database."}
