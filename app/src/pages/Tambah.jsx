import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useKoleksi from '../hooks/useKoleksi.js'
import './Tambah.css'

const AWAL = { judul: '', kategori: 'Wisata Alam', kabupatenKota: '', hargaRp: '', jamBuka: '', deskripsi: '' }
const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

export default function Tambah() {
  const { tambah, kategoriList } = useKoleksi()
  const navigate = useNavigate()
  const [form, setForm] = useState(AWAL)
  const [catatanAi, setCatatanAi] = useState('')
  const [hasilAi, setHasilAi] = useState(null)
  const [memuatAi, setMemuatAi] = useState(false)
  const [galatAi, setGalatAi] = useState('')
  const [galat, setGalat] = useState('')
  const [mengirim, setMengirim] = useState(false)
  const kendaliAi = useRef(null)

  const ubah = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const mintaSaranAi = async () => {
    if (form.judul.trim().length < 3 || catatanAi.trim().length < 10) {
      setGalatAi('Isi judul minimal 3 karakter dan catatan minimal 10 karakter untuk saran AI.')
      return
    }
    kendaliAi.current?.abort()
    const controller = new AbortController()
    kendaliAi.current = controller

    try {
      setMemuatAi(true)
      setGalatAi('')
      const resp = await fetch(`${API_URL}/ai/saran-kuliner`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ judul: form.judul.trim(), catatan: catatanAi.trim() }),
        signal: controller.signal,
      })
      if (!resp.ok) {
        const errData = await resp.json().catch(() => ({}))
        throw new Error(errData.detail || `Gagal meminta saran AI (${resp.status})`)
      }
      const data = await resp.json()
      setHasilAi(data)
      setForm((prev) => ({
        ...prev,
        kategori: data.kategori || prev.kategori,
        deskripsi: data.ringkasan || prev.deskripsi,
      }))
    } catch (err) {
      if (err.name === 'AbortError') {
        setGalatAi('Permintaan saran AI dibatalkan.')
      } else {
        setGalatAi(err.message || 'Gagal menghubungi layanan AI.')
      }
    } finally {
      setMemuatAi(false)
    }
  }

  const batalAi = () => {
    kendaliAi.current?.abort()
  }

  const ubahRingkasanAi = (e) => {
    const teksBaru = e.target.value
    setHasilAi((prev) => (prev ? { ...prev, ringkasan: teksBaru } : prev))
    setForm((prev) => ({ ...prev, deskripsi: teksBaru }))
  }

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
      await tambah({
        ...form,
        judul: form.judul.trim(),
        deskripsi: form.deskripsi.trim() || catatanAi.trim() || null,
      })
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

      <label htmlFor="catatanAi">Catatan / Deskripsi Singkat (untuk AI)</label>
      <textarea
        id="catatanAi"
        rows={3}
        placeholder="Tulis info menu andalan, suasana, atau daya tarik tempat..."
        value={catatanAi}
        onChange={(e) => setCatatanAi(e.target.value)}
      />

      <div className="ai-aksi">
        <button type="button" onClick={mintaSaranAi} disabled={memuatAi}>
          {memuatAi ? 'Meminta Saran AI...' : 'Saran Kategori & Ringkasan AI'}
        </button>
        {memuatAi && (
          <button type="button" className="tombol-batal" onClick={batalAi}>
            Batal
          </button>
        )}
      </div>

      {memuatAi && (
        <p role="status" className="ai-status">
          Sedang menganalisis kategori dan membuat ringkasan...
        </p>
      )}

      {galatAi && <p role="alert">{galatAi}</p>}

      {hasilAi && (
        <section className="kotak-ai" aria-label="Hasil Saran AI">
          <span className="label-ai">Dibuat AI, periksa sebelum dipakai</span>
          <p className="info-ai">
            Saran Kategori: <strong>{hasilAi.kategori}</strong> (Keyakinan: {hasilAi.keyakinan})
          </p>
          {hasilAi.keyakinan === 'rendah' && (
            <p role="alert" className="peringatan-keyakinan">
              Peringatan: Tingkat keyakinan AI rendah. Harap periksa kembali kategori dan ringkasan secara manual.
            </p>
          )}
          <label htmlFor="ringkasanAi">Ringkasan Deskripsi (Dapat Diedit)</label>
          <textarea
            id="ringkasanAi"
            rows={3}
            value={hasilAi.ringkasan}
            onChange={ubahRingkasanAi}
          />
        </section>
      )}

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
