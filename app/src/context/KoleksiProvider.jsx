import { useEffect, useState } from 'react'
import { KoleksiContext } from './koleksiContext.js'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

function normalisasiItem(row) {
  return {
    ...row,
    id: String(row.id),
    kategori: typeof row.kategori === 'object' && row.kategori !== null ? row.kategori.nama : row.kategori,
    kategoriId: row.kategori_id ?? row.kategori?.id ?? null,
    hargaTiket: row.harga_tiket ?? row.hargaTiket ?? 0,
    jamBuka: row.jam_buka ?? row.jamBuka ?? '',
  }
}

export function KoleksiProvider({ children }) {
  const [items, setItems] = useState([])
  const [kategoriList, setKategoriList] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let aktif = true
    async function muat() {
      try {
        const [resKat, resItems] = await Promise.all([
          fetch(API_URL + '/kategori'),
          fetch(API_URL + '/items'),
        ])
        if (!resKat.ok) throw new Error('Gagal memuat kategori (status ' + resKat.status + ')')
        if (!resItems.ok) throw new Error('Gagal memuat data (status ' + resItems.status + ')')
        const [dataKat, dataItems] = await Promise.all([resKat.json(), resItems.json()])
        if (aktif) {
          setKategoriList(dataKat)
          setItems(dataItems.map(normalisasiItem))
        }
      } catch (err) {
        if (aktif) setError(err.message)
      } finally {
        if (aktif) setLoading(false)
      }
    }
    muat()
    return () => { aktif = false }
  }, [])

  const resolveKategoriId = (form) => {
    if (form.kategori_id) return Number(form.kategori_id)
    const cocok = kategoriList.find((k) => k.nama === form.kategori)
    return cocok ? cocok.id : 1
  }

  const tambah = async (form) => {
    const payload = {
      judul: form.judul.trim(),
      kategori_id: resolveKategoriId(form),
      kabupaten: (form.kabupatenKota ?? form.kabupaten ?? '').trim(),
      harga_tiket: Number(form.hargaRp ?? form.hargaTiket ?? form.harga_tiket ?? 0) || 0,
      jam_buka: (form.jamBuka ?? form.jam_buka ?? '').trim(),
      deskripsi: form.deskripsi ? form.deskripsi.trim() : null,
    }
    const res = await fetch(API_URL + '/items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (!res.ok) throw new Error('Gagal menambah data (status ' + res.status + ')')
    const baru = normalisasiItem(await res.json())
    setItems((lama) => [...lama, baru])
    return baru
  }

  const ubah = async (id, form) => {
    const payload = {
      judul: form.judul.trim(),
      kategori_id: resolveKategoriId(form),
      kabupaten: (form.kabupatenKota ?? form.kabupaten ?? '').trim(),
      harga_tiket: Number(form.hargaRp ?? form.hargaTiket ?? form.harga_tiket ?? 0) || 0,
      jam_buka: (form.jamBuka ?? form.jam_buka ?? '').trim(),
      deskripsi: form.deskripsi ? form.deskripsi.trim() : null,
    }
    const res = await fetch(API_URL + '/items/' + id, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (!res.ok) throw new Error('Gagal mengubah data (status ' + res.status + ')')
    const terbarui = normalisasiItem(await res.json())
    setItems((lama) => lama.map((item) => (item.id === String(id) ? terbarui : item)))
    return terbarui
  }

  const hapus = async (id) => {
    const res = await fetch(API_URL + '/items/' + id, { method: 'DELETE' })
    if (!res.ok) throw new Error('Gagal menghapus data (status ' + res.status + ')')
    setItems((lama) => lama.filter((item) => item.id !== String(id)))
  }

  return (
    <KoleksiContext.Provider value={{ items, kategoriList, loading, error, tambah, ubah, hapus }}>
      {children}
    </KoleksiContext.Provider>
  )
}
