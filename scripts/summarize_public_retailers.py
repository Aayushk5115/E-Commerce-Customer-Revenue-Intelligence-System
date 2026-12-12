"""Summarize the original Olist and UCI clickstream archives for the dashboard."""

import argparse
import csv
import io
import json
from collections import Counter, defaultdict
from datetime import date
from decimal import Decimal
from zipfile import ZipFile


def rows(archive, name, delimiter=","):
    with archive.open(name) as stream:
        yield from csv.DictReader(
            io.TextIOWrapper(stream, encoding="utf-8-sig", newline=""),
            delimiter=delimiter,
        )


def summarize_olist(path):
    with ZipFile(path) as archive:
        orders = {
            row["order_id"]: row for row in rows(archive, "olist_orders_dataset.csv")
        }
        customers = {
            row["customer_id"]: row["customer_unique_id"]
            for row in rows(archive, "olist_customers_dataset.csv")
        }
        monthly_sales = Counter()
        delivered_orders = set()
        buyers = set()
        item_count = 0
        source_items = 0
        purchase_dates = []
        item_keys = set()
        for item in rows(archive, "olist_order_items_dataset.csv"):
            source_items += 1
            order_id = item["order_id"]
            key = (order_id, item["order_item_id"])
            if key in item_keys:
                raise ValueError(f"Duplicate source order item: {key}")
            item_keys.add(key)
            order = orders[order_id]
            if order["order_status"] != "delivered":
                continue
            purchase_date = date.fromisoformat(order["order_purchase_timestamp"][:10])
            centavos = Decimal(item["price"]) * 100
            if centavos < 0 or centavos != centavos.to_integral_value():
                raise ValueError(f"Unexpected item price: {item['price']}")
            monthly_sales[purchase_date.strftime("%Y-%m")] += int(centavos)
            delivered_orders.add(order_id)
            buyers.add(customers[order["customer_id"]])
            purchase_dates.append(purchase_date)
            item_count += 1
        if len(orders) != 99_441 or source_items != 112_650:
            raise ValueError("The Olist archive does not match the published dataset size")
        return {
            "from": min(purchase_dates).isoformat(),
            "through": max(purchase_dates).isoformat(),
            "sourceOrders": len(orders),
            "deliveredOrders": len(delivered_orders),
            "buyers": len(buyers),
            "deliveredItems": item_count,
            "months": sorted(monthly_sales.items()),
        }


def summarize_clickstream(path):
    with ZipFile(path) as archive:
        monthly_visits = Counter()
        sessions = defaultdict(set)
        models = set()
        for row in rows(archive, "e-shop clothing 2008.csv", ";"):
            row = {key.strip().lower(): value.strip() for key, value in row.items()}
            month = f'{int(row["year"]):04d}-{int(row["month"]):02d}'
            monthly_visits[month] += 1
            sessions[month].add(row["session id"])
            models.add(row["page 2 (clothing model)"])
        clicks = sum(monthly_visits.values())
        if clicks != 165_474:
            raise ValueError("The UCI archive does not match the published dataset size")
        return {
            "clicks": clicks,
            "sessions": len(set().union(*sessions.values())),
            "clothingModels": len(models),
            "months": sorted(monthly_visits.items()),
        }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("olist_archive")
    parser.add_argument("uci_clickstream_archive")
    args = parser.parse_args()
    print(json.dumps({
        "olist": summarize_olist(args.olist_archive),
        "clickstream": summarize_clickstream(args.uci_clickstream_archive),
    }, indent=2))
