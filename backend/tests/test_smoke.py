"""API contract checks that require neither MongoDB nor a Clerk session."""

import httpx
import pytest

from lib.product_import import build_template, parse_sheet


@pytest.fixture
async def app_client(monkeypatch):
    monkeypatch.setenv("MONGO_URL", "mongodb://127.0.0.1:27017")
    monkeypatch.setenv("DB_NAME", "store_smoke")
    monkeypatch.setenv("CLERK_PUBLISHABLE_KEY", "pk_test_placeholder")
    monkeypatch.setenv("CLERK_SECRET_KEY", "sk_test_placeholder")
    from server import app

    async with httpx.AsyncClient(
        transport=httpx.ASGITransport(app=app), base_url="http://testserver/api/"
    ) as client:
        yield client


async def test_api_identity(app_client):
    response = await app_client.get("./")
    assert response.status_code == 200
    assert response.json() == {"message": "Kumar Medical Store API"}


@pytest.mark.parametrize("path", ["me", "users", "admin/stats", "admin/enquiries", "admin/imports", "admin/imports/template"])
async def test_signed_out_requests_are_rejected(app_client, path):
    response = await app_client.get(path)
    assert response.status_code == 401
    assert response.json()["detail"] == "Not signed in"


async def test_empty_cart_is_rejected_before_write(app_client):
    response = await app_client.post(
        "enquiries", json={"kind": "cart", "name": "Test Customer", "phone": "9000000000"}
    )
    assert response.status_code == 400
    assert response.json()["detail"] == "Add at least one product to your enquiry"


def test_generated_xlsx_template_can_be_imported():
    rows, errors, total, _ = parse_sheet(build_template(["Test Category"]), "template.xlsx")
    assert not errors
    assert len(rows) == total > 0


def test_csv_import_reports_duplicate_and_fractional_quantity():
    data = b"Product Code,Product Name,Quantity\nA100,First Item,4\nA100,Duplicate Item,1\nB200,Other Item,1.5\n"
    rows, errors, total, _ = parse_sheet(data, "products.csv")
    assert total == 3
    assert [row.quantity for row in rows] == [4]
    assert [(error.row, error.message) for error in errors] == [
        (3, "Duplicate of row 2"),
        (4, "Quantity '1.5' must be a whole number 0 or more"),
    ]
