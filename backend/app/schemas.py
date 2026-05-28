from datetime import date, datetime

from pydantic import BaseModel, ConfigDict


class NotificationBase(BaseModel):
    nhan_hieu: str
    so_dang_ky: str
    khach_hang: str
    ngay_dang_ky: date
    ngay_het_han: date
    ngay_thong_bao: date


class NotificationCreate(NotificationBase):
    pass


class NotificationUpdate(NotificationBase):
    pass


class NotificationRead(NotificationBase):
    id: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
