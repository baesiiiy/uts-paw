import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useKoleksi from '../hooks/useKoleksi.js'
import './Tambah.css'

const AWAL = { judul: '', kategori: 'Wisata Alam', kabupatenKota: '', hargaRp: '', jamBuka: '' }

export default function Tambah() {
  const { tambah, kategoriList } = useKoleksi()
  const navigate = useNavigate()
  const [form, setForm] = useState(AWAL)
  const [galat, setGalat] = useState('')
  const [mengirim, setMengirim] = useState(false)

  const ubah = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const simpan = async (e) => {
    e.preventDefault()
    if (form.judul.trim().length < 3) {
      setGalat('Judul wajib diisi, minimal 3 karakter.')
      return
    }
    if (form.kabupatenKota.trim().length < 3) {
      setGalat('Kabupaten/Kota wajib diisi, minimal 3 karakter.')
      return
    }
    if (form.jamBuka.trim().length < 3) {
      setGalat('Jam buka wajib diisi, minimal 3 karakter.')
      return
    }
    try {
      setMengirim(true)
      setGalat('')
      await tambah({ ...form, judul: form.judul.trim() })
      navigate('/koleksi')
    } catch (err) {
      setGalat(err.message)
    } finally {
      setMengirim(false)
    }
  }

  const opsiKategori = kategoriList?.length
    ? kategoriList.map((k) => k.nama)
    : ['Wisata Alam', 'Wisata Edukasi', 'Kuliner', 'Wisata Pantai']

  return (
    <form className="formulir" onSubmit={simpan} noValidate>
      <h1>Tambah Data Destinasi</h1>

      {galat && <p role="alert">{galat}</p>}
      <label htmlFor="judul">Judul Destinasi</label>
      <input id="judul" name="judul" value={form.judul} onChange={ubah} />

      <label htmlFor="kategori">Kategori</label>
      <select id="kategori" name="kategori" value={form.kategori} onChange={ubah}>
        {opsiKategori.map((nama) => (
          <option key={nama} value={nama}>{nama}</option>
        ))}
      </select>

      <label htmlFor="kabupatenKota">Kabupaten Kota</label>
      <input id="kabupatenKota" name="kabupatenKota" value={form.kabupatenKota} onChange={ubah} />

      <label htmlFor="hargaRp">Harga Tiket (Rp)</label>
      <input id="hargaRp" name="hargaRp" type="number" min="0" value={form.hargaRp} onChange={ubah} />

      <label htmlFor="jamBuka">Jam Buka</label>
      <input id="jamBuka" name="jamBuka" value={form.jamBuka} onChange={ubah} />

      <button type="submit" disabled={mengirim}>{mengirim ? 'Menyimpan...' : 'Simpan'}</button>
    </form>
  )
}
