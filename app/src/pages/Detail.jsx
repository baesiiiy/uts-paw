import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import useKoleksi from '../hooks/useKoleksi.js'

export default function Detail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { items, kategoriList, loading, ubah, hapus } = useKoleksi()
  const item = items.find((i) => String(i.id) === id)
  const [modeEdit, setModeEdit] = useState(false)
  const [galat, setGalat] = useState('')
  const [form, setForm] = useState(null)

  if (loading) return <p>Memuat data...</p>
  if (!item) {
    return (
      <section>
        <h1>Item tidak ditemukan</h1>
        <Link to="/koleksi">Kembali ke koleksi</Link>
      </section>
    )
  }

  const mulaiEdit = () => {
    setForm({
      judul: item.judul,
      kategori: item.kategori,
      kabupatenKota: item.kabupaten,
      hargaRp: String(item.hargaTiket ?? 0),
      jamBuka: item.jamBuka,
    })
    setGalat('')
    setModeEdit(true)
  }

  const simpanEdit = async (e) => {
    e.preventDefault()
    try {
      setGalat('')
      await ubah(item.id, form)
      setModeEdit(false)
    } catch (err) {
      setGalat(err.message)
    }
  }

  const konfirmasiHapus = async () => {
    if (window.confirm('Hapus "' + item.judul + '"?')) {
      try {
        await hapus(item.id)
        navigate('/koleksi')
      } catch (err) {
        setGalat(err.message)
      }
    }
  }

  const opsiKategori = kategoriList?.length
    ? kategoriList.map((k) => k.nama)
    : ['Wisata Alam', 'Wisata Edukasi', 'Kuliner', 'Wisata Pantai']

  return (
    <section>
      <h1>{item.judul}</h1>
      {galat && <p role="alert">{galat}</p>}

      {modeEdit && form ? (
        <form className="formulir" onSubmit={simpanEdit}>
          <label htmlFor="edit-judul">Judul Destinasi</label>
          <input id="edit-judul" value={form.judul} onChange={(e) => setForm({ ...form, judul: e.target.value })} />

          <label htmlFor="edit-kategori">Kategori</label>
          <select id="edit-kategori" value={form.kategori} onChange={(e) => setForm({ ...form, kategori: e.target.value })}>
            {opsiKategori.map((nama) => (
              <option key={nama} value={nama}>{nama}</option>
            ))}
          </select>

          <label htmlFor="edit-kabupaten">Kabupaten/Kota</label>
          <input id="edit-kabupaten" value={form.kabupatenKota} onChange={(e) => setForm({ ...form, kabupatenKota: e.target.value })} />

          <label htmlFor="edit-harga">Harga Tiket (Rp)</label>
          <input id="edit-harga" type="number" min="0" value={form.hargaRp} onChange={(e) => setForm({ ...form, hargaRp: e.target.value })} />

          <label htmlFor="edit-jam">Jam Buka</label>
          <input id="edit-jam" value={form.jamBuka} onChange={(e) => setForm({ ...form, jamBuka: e.target.value })} />

          <div className="aksi">
            <button type="submit">Simpan Perubahan</button>
            <button type="button" onClick={() => setModeEdit(false)}>Batal</button>
          </div>
        </form>
      ) : (
        <>
          <dl>
            <dt>Kategori</dt>
            <dd>{item.kategori}</dd>

            <dt>Kabupaten/Kota</dt>
            <dd>{item.kabupaten}</dd>

            <dt>Harga Tiket (Rp)</dt>
            <dd>{item.hargaTiket}</dd>

            <dt>Jam Buka</dt>
            <dd>{item.jamBuka}</dd>
          </dl>

          <div className="aksi">
            <button type="button" onClick={mulaiEdit}>Edit</button>
            <button type="button" onClick={konfirmasiHapus}>Hapus</button>
            <Link to="/koleksi">Kembali</Link>
          </div>
        </>
      )}
    </section>
  )
}
