from typing import Literal

from fastapi import Depends, FastAPI, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import asc, desc
from sqlalchemy.orm import Session

from .config import settings
from .database import Base, engine, get_db
from .models import Notification
from .schemas import NotificationCreate, NotificationRead, NotificationUpdate

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Notification App BQH API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in settings.cors_origins.split(",") if origin.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SORTABLE_FIELDS = {
    "id": Notification.id,
    "nhan_hieu": Notification.nhan_hieu,
    "so_dang_ky": Notification.so_dang_ky,
    "khach_hang": Notification.khach_hang,
    "ngay_dang_ky": Notification.ngay_dang_ky,
    "ngay_het_han": Notification.ngay_het_han,
    "ngay_thong_bao": Notification.ngay_thong_bao,
    "created_at": Notification.created_at,
    "updated_at": Notification.updated_at,
}


@app.get("/health")
def health_check():
    return {"status": "ok"}


@app.get("/notifications", response_model=list[NotificationRead])
def list_notifications(
    sort_by: str = Query(default="ngay_thong_bao"),
    sort_dir: Literal["asc", "desc"] = "asc",
    db: Session = Depends(get_db),
):
    sort_column = SORTABLE_FIELDS.get(sort_by, Notification.ngay_thong_bao)
    order_by = asc(sort_column) if sort_dir == "asc" else desc(sort_column)
    return db.query(Notification).order_by(order_by, Notification.id.asc()).all()


@app.post("/notifications", response_model=NotificationRead, status_code=status.HTTP_201_CREATED)
def create_notification(payload: NotificationCreate, db: Session = Depends(get_db)):
    notification = Notification(**payload.model_dump())
    db.add(notification)
    db.commit()
    db.refresh(notification)
    return notification


@app.put("/notifications/{notification_id}", response_model=NotificationRead)
def update_notification(
    notification_id: int,
    payload: NotificationUpdate,
    db: Session = Depends(get_db),
):
    notification = db.get(Notification, notification_id)
    if notification is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Notification not found")

    for key, value in payload.model_dump().items():
        setattr(notification, key, value)

    db.commit()
    db.refresh(notification)
    return notification


@app.delete("/notifications/{notification_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_notification(notification_id: int, db: Session = Depends(get_db)):
    notification = db.get(Notification, notification_id)
    if notification is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Notification not found")

    db.delete(notification)
    db.commit()
