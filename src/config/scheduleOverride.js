// src/config/scheduleOverride.js

// Isi periode operasional yang diumumkan puskesmas (tanggal awal dan akhir inklusif).
// Format: { from: "YYYY-MM-DD", to: "YYYY-MM-DD" }
export const RAMADAN_PERIODS = [];

// Default Ramadan: Senin-Jumat 08:00-15:00.
export const RAMADAN_DEFAULT = {
  Senin: "08:00-15:00",
  Selasa: "08:00-15:00",
  Rabu: "08:00-15:00",
  Kamis: "08:00-15:00",
  Jumat: "08:00-15:00",
  Sabtu: "Tutup",
  Minggu: "Tutup",
};

// Libur nasional dan cuti bersama 2026.
// Sumber: SKB 3 Menteri Nomor 1497/2025, 2/2025, dan 5/2025.
const NATIONAL_HOLIDAYS_2026 = {
  "2026-01-01": "Tahun Baru 2026 Masehi",
  "2026-01-16": "Isra Mikraj Nabi Muhammad saw.",
  "2026-02-17": "Tahun Baru Imlek 2577 Kongzili",
  "2026-03-19": "Hari Suci Nyepi Tahun Baru Saka 1948",
  "2026-03-21": "Hari Raya Idulfitri 1447 H",
  "2026-03-22": "Hari Raya Idulfitri 1447 H",
  "2026-04-03": "Wafat Yesus Kristus",
  "2026-04-05": "Kebangkitan Yesus Kristus (Paskah)",
  "2026-05-01": "Hari Buruh Internasional",
  "2026-05-14": "Kenaikan Yesus Kristus",
  "2026-05-27": "Hari Raya Iduladha 1447 H",
  "2026-05-31": "Hari Raya Waisak 2570 BE",
  "2026-06-01": "Hari Lahir Pancasila",
  "2026-06-16": "1 Muharam Tahun Baru Islam 1448 H",
  "2026-08-17": "Proklamasi Kemerdekaan",
  "2026-08-25": "Maulid Nabi Muhammad saw.",
  "2026-12-25": "Kelahiran Yesus Kristus",
};

const COLLECTIVE_LEAVE_2026 = {
  "2026-02-16": "Cuti bersama Tahun Baru Imlek 2577 Kongzili",
  "2026-03-18": "Cuti bersama Hari Suci Nyepi Tahun Baru Saka 1948",
  "2026-03-20": "Cuti bersama Hari Raya Idulfitri 1447 H",
  "2026-03-23": "Cuti bersama Hari Raya Idulfitri 1447 H",
  "2026-03-24": "Cuti bersama Hari Raya Idulfitri 1447 H",
  "2026-05-15": "Cuti bersama Kenaikan Yesus Kristus",
  "2026-05-28": "Cuti bersama Hari Raya Iduladha 1447 H",
  "2026-12-24": "Cuti bersama Kelahiran Yesus Kristus",
};

// SKB 3 Menteri Nomor 1205/2026, 3/2026, dan 2/2026.
// https://setneg.go.id/baca/index/inilah_skb_3_menteri_libur_nasional_dan_cuti_bersama_2027
const NATIONAL_HOLIDAYS_2027 = {
  "2027-01-01": "Tahun Baru 2027 Masehi",
  "2027-01-05": "Isra Mikraj Nabi Muhammad saw. 1448 H",
  "2027-02-06": "Tahun Baru Imlek 2578 Kongzili",
  "2027-03-08": "Hari Suci Nyepi Tahun Baru Saka 1949",
  "2027-03-10": "Hari Raya Idulfitri 1448 H",
  "2027-03-11": "Hari Raya Idulfitri 1448 H",
  "2027-03-26": "Wafat Yesus Kristus",
  "2027-03-28": "Kebangkitan Yesus Kristus (Paskah)",
  "2027-05-01": "Hari Buruh Internasional",
  "2027-05-06": "Kenaikan Yesus Kristus",
  "2027-05-17": "Hari Raya Iduladha 1448 H",
  "2027-05-20": "Hari Raya Waisak 2571 BE",
  "2027-06-01": "Hari Lahir Pancasila",
  "2027-06-06": "1 Muharam Tahun Baru Islam 1449 H",
  "2027-08-15": "Maulid Nabi Muhammad saw.",
  "2027-08-17": "Proklamasi Kemerdekaan",
  "2027-12-25": "Kelahiran Yesus Kristus",
  "2027-12-26": "Isra Mikraj Nabi Muhammad saw. 1449 H",
};

const COLLECTIVE_LEAVE_2027 = {
  "2027-02-05": "Cuti bersama Tahun Baru Imlek 2578 Kongzili",
  "2027-03-09": "Cuti bersama Hari Raya Idulfitri 1448 H",
  "2027-03-12": "Cuti bersama Hari Raya Idulfitri 1448 H",
  "2027-03-15": "Cuti bersama Hari Raya Idulfitri 1448 H",
  "2027-03-25": "Cuti bersama Wafat Yesus Kristus",
  "2027-05-18": "Cuti bersama Hari Raya Iduladha 1448 H",
  "2027-05-19": "Cuti bersama Hari Raya Waisak 2571 BE",
  "2027-12-24": "Cuti bersama Kelahiran Yesus Kristus",
};

export const HOLIDAY_DATES = {
  ...NATIONAL_HOLIDAYS_2026,
  ...COLLECTIVE_LEAVE_2026,
  ...NATIONAL_HOLIDAYS_2027,
  ...COLLECTIVE_LEAVE_2027,
};

// Poli yang tetap buka saat libur nasional/cuti bersama pada hari kerja.
// ID ini mengikuti data di src/data/services/core.js.
export const ALWAYS_OPEN_POLI_IDS = new Set([
  "igd",
  "pelayanan-24",
  "farmasi",
  "RB",
  "pendaftaran_online",
]);
