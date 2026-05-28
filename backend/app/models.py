from datetime import date, datetime

from sqlalchemy import Date, DateTime, Integer, String, func
from sqlalchemy.orm import Mapped, mapped_column

from .database import Base


class Notification(Base):
    __tablename__ = "notifications"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    nhan_hieu: Mapped[str] = mapped_column(String(255), nullable=False)
    so_dang_ky: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    khach_hang: Mapped[str] = mapped_column(String(255), nullable=False)
    ngay_dang_ky: Mapped[date] = mapped_column(Date, nullable=False)
    ngay_het_han: Mapped[date] = mapped_column(Date, nullable=False)
    ngay_thong_bao: Mapped[date] = mapped_column(Date, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )
