import uuid
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, File, HTTPException, Response, UploadFile

from lib.db import db
from lib.product_import import MAX_BYTES, ImportFileError, apply_import, build_template, parse_sheet, plan_import
from lib.roles import require_admin
from lib.text import aware
from models.imports import ImportLog, ImportPreview, ImportRow, ImportRowError

router = APIRouter()

XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"


@router.get("/admin/imports/template")
async def download_template(_: dict = Depends(require_admin)):
    names = [c["name"] for c in await db.categories.find({}, {"_id": 0, "name": 1}).sort("sort_order", 1).to_list(200)]
    return Response(
        content=build_template(names), media_type=XLSX,
        headers={"Content-Disposition": 'attachment; filename="kumar-medical-products-template.xlsx"'},
    )


def _preview(job_id: str, file_name: str, total: int, valid: int, plan: dict) -> ImportPreview:
    errors: list[ImportRowError] = plan["errors"]
    return ImportPreview(
        job_id=job_id, file_name=file_name, total_rows=total, valid_rows=len(plan["adds"]) + len(plan["updates"]),
        to_add=len(plan["adds"]), to_update=len(plan["updates"]), to_mark_out=len(plan["mark_out"]),
        new_categories=list(plan["new_cats"].values()), mark_out_names=[p["name"] for p in plan["mark_out"][:15]],
        errors=errors[:200], error_count=len(errors),
    )


@router.post("/admin/imports/preview", response_model=ImportPreview)
async def preview_import(file: UploadFile = File(...), admin: dict = Depends(require_admin)):
    data = await file.read(MAX_BYTES + 1)
    file_name = (file.filename or "products.xlsx")[:200]
    try:
        rows, errors, total, error_keys = parse_sheet(data, file_name)
    except ImportFileError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    if total == 0:
        raise HTTPException(status_code=400, detail="No product rows found under the column headings.")
    plan = await plan_import(rows, errors, error_keys)
    now = datetime.now(timezone.utc)
    # Stale previews: keep the record, drop the bulky row data.
    await db.import_jobs.update_many(
        {"status": "pending", "created_at": {"$lt": now - timedelta(days=1)}},
        {"$set": {"status": "expired"}, "$unset": {"rows": "", "errors": "", "error_keys": ""}},
    )
    job_id = str(uuid.uuid4())
    await db.import_jobs.insert_one({
        "id": job_id, "file_name": file_name, "status": "pending", "created_at": now, "total_rows": total,
        "created_by": admin.get("email") or admin.get("user_id", ""),
        "rows": [r.model_dump() for r in rows], "errors": [e.model_dump() for e in errors], "error_keys": error_keys,
    })
    return _preview(job_id, file_name, total, len(rows), plan)


@router.post("/admin/imports/{job_id}/confirm", response_model=ImportLog)
async def confirm_import(job_id: str, admin: dict = Depends(require_admin)):
    # Claim the job atomically so a double-click can't import twice.
    job = await db.import_jobs.find_one_and_update(
        {"id": job_id, "status": "pending"}, {"$set": {"status": "running"}}, projection={"_id": 0}
    )
    if not job:
        raise HTTPException(status_code=404, detail="This preview has expired or was already imported. Please upload the file again.")
    try:
        rows = [ImportRow(**r) for r in job["rows"]]
        errors = [ImportRowError(**e) for e in job["errors"]]
        plan = await plan_import(rows, errors, job.get("error_keys", []))  # re-plan against the catalogue as it is now
        result = await apply_import(plan)
    except Exception:
        await db.import_jobs.update_one({"id": job_id}, {"$set": {"status": "pending"}})
        raise
    log = ImportLog(
        id=job_id, file_name=job["file_name"], uploaded_by=admin.get("email") or job.get("created_by", ""),
        created_at=datetime.now(timezone.utc), skipped_rows=len(plan["errors"]), **result,
    )
    await db.import_logs.insert_one(log.model_dump())
    await db.import_jobs.update_one({"id": job_id}, {"$set": {"status": "done"}, "$unset": {"rows": "", "errors": "", "error_keys": ""}})
    return log


@router.delete("/admin/imports/{job_id}", status_code=204)
async def cancel_import(job_id: str, _: dict = Depends(require_admin)):
    await db.import_jobs.update_one(
        {"id": job_id, "status": "pending"},
        {"$set": {"status": "cancelled"}, "$unset": {"rows": "", "errors": "", "error_keys": ""}},
    )


@router.get("/admin/imports", response_model=list[ImportLog])
async def import_history(_: dict = Depends(require_admin)):
    docs = await db.import_logs.find({}, {"_id": 0}).sort("created_at", -1).limit(20).to_list(20)
    return [ImportLog(**aware(d, "created_at")) for d in docs]
