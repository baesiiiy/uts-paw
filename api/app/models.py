from sqlalchemy import CheckConstraint, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from .database import Base

class Kategori(Base):
    __tablename__ = 'kategori'
    __table_args__ = (CheckConstraint('char_length(trim(nama)) >= 3', name='ck_kategori_nama_min'),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    nama: Mapped[str] = mapped_column(String(60), unique=True, nullable=False)

    items: Mapped[list['Item']] = relationship(back_populates='kategori')

class Item(Base):
    __tablename__ = 'item'
    __table_args__ = (
        CheckConstraint('char_length(trim(judul)) >= 3', name='ck_item_judul_min'),
        CheckConstraint('char_length(trim(kabupaten)) >= 3', name='ck_item_kabupaten_min'),
        CheckConstraint('harga_tiket >= 0', name='ck_item_harga_nonneg'),
        CheckConstraint('char_length(trim(jam_buka)) >= 3', name='ck_item_jam_min'),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    judul: Mapped[str] = mapped_column(String(120), nullable=False)
    kategori_id: Mapped[int] = mapped_column(ForeignKey('kategori.id', ondelete='RESTRICT'), nullable=False)
    kabupaten: Mapped[str] = mapped_column(String(80), nullable=False)
    harga_tiket: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    jam_buka: Mapped[str] = mapped_column(String(60), nullable=False)
    deskripsi: Mapped[str | None] = mapped_column(Text, nullable=True)

    kategori: Mapped['Kategori'] = relationship(back_populates='items')
