from pydantic import BaseModel, ConfigDict, Field

class KategoriOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    nama: str

class ItemBase(BaseModel):
    judul: str = Field(..., min_length=3, max_length=120)
    kategori_id: int = Field(..., ge=1)
    kabupaten: str = Field(..., min_length=3, max_length=80)
    harga_tiket: int = Field(default=0, ge=0)
    jam_buka: str = Field(..., min_length=3, max_length=60)
    deskripsi: str | None = None

class ItemCreate(ItemBase):
    pass

class ItemUpdate(BaseModel):
    judul: str | None = Field(default=None, min_length=3, max_length=120)
    kategori_id: int | None = Field(default=None, ge=1)
    kabupaten: str | None = Field(default=None, min_length=3, max_length=80)
    harga_tiket: int | None = Field(default=None, ge=0)
    jam_buka: str | None = Field(default=None, min_length=3, max_length=60)
    deskripsi: str | None = None

class ItemOut(ItemBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    kategori: KategoriOut | None = None
