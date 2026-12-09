BEGIN;

INSERT INTO kategori (nama) VALUES
  ('Wisata Alam'),
  ('Wisata Edukasi'),
  ('Kuliner'),
  ('Wisata Pantai');

INSERT INTO item (judul, kategori_id, kabupaten, harga_tiket, jam_buka, deskripsi) VALUES
  ('Bukit Aslan', (SELECT id FROM kategori WHERE nama = 'Wisata Alam'), 'Bandar Lampung', 35000, 'Selasa - Minggu : 10.00 - 22.00', NULL),
  ('Taman Nasional Way Kambas', (SELECT id FROM kategori WHERE nama = 'Wisata Alam'), 'Lampung Timur', 30000, 'Senin - Minggu : 08.00 - 18.00', NULL),
  ('Wira Garden', (SELECT id FROM kategori WHERE nama = 'Wisata Alam'), 'Bandar Lampung', 75000, 'Senin - Minggu : 08.00 - 17.00', NULL),
  ('Museum Lampung', (SELECT id FROM kategori WHERE nama = 'Wisata Edukasi'), 'Bandar Lampung', 5000, 'Selasa - Minggu : 08.00 - 15.00', NULL),
  ('Bakso Son Haji Sony 1', (SELECT id FROM kategori WHERE nama = 'Kuliner'), 'Bandar Lampung', 25000, 'Senin - Minggu : 10.00 - 21.00', NULL),
  ('Perpustakaan Lampung', (SELECT id FROM kategori WHERE nama = 'Wisata Edukasi'), 'Bandar Lampung', 0, 'Senin - Sabtu : 08.00 - 16.00', NULL),
  ('Pempek 123', (SELECT id FROM kategori WHERE nama = 'Kuliner'), 'Bandar Lampung', 5000, 'Senin - Minggu : 09.00 - 18.00', NULL),
  ('Saung Bang Ocit', (SELECT id FROM kategori WHERE nama = 'Kuliner'), 'Bandar Lampung', 25000, 'Senin - Minggu : 09.30 - 20.30', NULL),
  ('Pantai Gigi Hiu', (SELECT id FROM kategori WHERE nama = 'Wisata Pantai'), 'Tanggamus', 20000, 'Senin - Minggu : 08.00 - 17.00', NULL),
  ('Pantai Rio by the Beach', (SELECT id FROM kategori WHERE nama = 'Wisata Pantai'), 'Lampung Selatan', 40000, 'Senin - Minggu : 07.00 - 20.00', NULL);

COMMIT;
