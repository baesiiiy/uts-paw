DROP TABLE IF EXISTS item;
DROP TABLE IF EXISTS kategori;

CREATE TABLE kategori (
  id SERIAL PRIMARY KEY,
  nama VARCHAR(60) UNIQUE NOT NULL CHECK (char_length(trim(nama)) >= 3)
);

CREATE TABLE item (
  id SERIAL PRIMARY KEY,
  judul VARCHAR(120) NOT NULL CHECK (char_length(trim(judul)) >= 3),
  kategori_id INT NOT NULL REFERENCES kategori(id) ON DELETE RESTRICT,
  kabupaten VARCHAR(80) NOT NULL CHECK (char_length(trim(kabupaten)) >= 3),
  harga_tiket INT NOT NULL DEFAULT 0 CHECK (harga_tiket >= 0),
  jam_buka VARCHAR(60) NOT NULL CHECK (char_length(trim(jam_buka)) >= 3),
  deskripsi TEXT
);
