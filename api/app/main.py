from fastapi import Depends, FastAPI, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload
from .ai_service import SaranKulinerIn, SaranKulinerOut, minta_saran_kuliner
from .database import get_db
from .models import Item, Kategori
from .schemas import ItemCreate, ItemOut, ItemUpdate, KategoriOut

app = FastAPI(title='API Direktori Wisata & Kuliner Lampung', version='1.0.0')

app.add_middleware(
    CORSMiddleware,
    allow_origins=['http://localhost:5173', 'http://127.0.0.1:5173'],
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)

@app.get('/kategori', response_model=list[KategoriOut])
def daftar_kategori(db: Session = Depends(get_db)):
    return db.scalars(select(Kategori).order_by(Kategori.nama)).all()

@app.get('/items', response_model=list[ItemOut])
def daftar_items(kategori_id: int | None = Query(default=None), db: Session = Depends(get_db)):
    stmt = select(Item).options(joinedload(Item.kategori)).order_by(Item.id)
    if kategori_id is not None:
        stmt = stmt.where(Item.kategori_id == kategori_id)
    return db.scalars(stmt).all()

@app.get('/items/{item_id}', response_model=ItemOut)
def detail_item(item_id: int, db: Session = Depends(get_db)):
    item = db.scalar(select(Item).options(joinedload(Item.kategori)).where(Item.id == item_id))
    if not item:
        raise HTTPException(status_code=404, detail='Item tidak ditemukan')
    return item

@app.post('/items', response_model=ItemOut, status_code=status.HTTP_201_CREATED)
def tambah_item(payload: ItemCreate, db: Session = Depends(get_db)):
    if not db.get(Kategori, payload.kategori_id):
        raise HTTPException(status_code=404, detail='Kategori tidak ditemukan')
    item = Item(**payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return db.scalar(select(Item).options(joinedload(Item.kategori)).where(Item.id == item.id))

@app.put('/items/{item_id}', response_model=ItemOut)
def ubah_item(item_id: int, payload: ItemUpdate, db: Session = Depends(get_db)):
    item = db.get(Item, item_id)
    if not item:
        raise HTTPException(status_code=404, detail='Item tidak ditemukan')
    data = payload.model_dump(exclude_unset=True)
    if 'kategori_id' in data and not db.get(Kategori, data['kategori_id']):
        raise HTTPException(status_code=404, detail='Kategori tidak ditemukan')
    for k, v in data.items():
        setattr(item, k, v)
    db.commit()
    return db.scalar(select(Item).options(joinedload(Item.kategori)).where(Item.id == item.id))

@app.delete('/items/{item_id}', status_code=status.HTTP_204_NO_CONTENT)
def hapus_item(item_id: int, db: Session = Depends(get_db)):
    item = db.get(Item, item_id)
    if not item:
        raise HTTPException(status_code=404, detail='Item tidak ditemukan')
    db.delete(item)
    db.commit()

@app.post('/ai/saran-kuliner', response_model=SaranKulinerOut)
async def saran_kuliner(body: SaranKulinerIn):
    return await minta_saran_kuliner(body.judul, body.catatan)
