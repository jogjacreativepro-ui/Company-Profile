export interface DefaultPackageScheme {
  code: string;
  tag: string;
  title: string;
  badge: string;
  timeline: string;
  suitableFor: string;
  highlights: readonly string[];
  ctaLabel: string;
  waMessage: string;
  isFeatured: boolean;
}

export interface DefaultFaqItem {
  question: string;
  answer: string;
}

export interface DefaultHomeProject {
  title: string;
  category: string;
  badgeLabel: string;
  description: string;
  href: string;
  imageUrl: string;
}

export interface SiteSettingsMap {
  whatsapp_number: string;
  whatsapp_display: string;
  email: string;
  studio_name: string;
  address: string;
  maps_url: string;
  office_hours: string;
  contact_heading: string;
  contact_lead: string;
  cta_primary_label: string;
}

export const defaultPackageSchemes: readonly DefaultPackageScheme[] = [
  {
    code: "starter",
    tag: "SKEMA 01 · PROFIL & LANDING",
    title: "Starter Bisnis",
    badge: "",
    timeline: "Estimasi ± 5-10 hari kerja",
    suitableFor:
      "Cocok untuk UMKM, company profile perdana, jasa profesional, maupun halaman promo terfokus.",
    highlights: [
      "Desain rapi menyesuaikan identitas usaha (non-template kaku)",
      "1 landing page lengkap atau hingga 5 halaman inti",
      "Tombol WhatsApp, formulir kontak, & sematan Google Maps",
      "Struktur SEO dasar serta optimasi kecepatan muat seluler",
      "Preview terlebih dahulu dan revisi terarah sebelum rilis",
    ],
    ctaLabel: "Konsultasi Skema Starter",
    waMessage:
      "Halo JCPWebSolutions, saya ingin konsultasi mengenai pembuatan website Skema Starter Bisnis.",
    isFeatured: false,
  },
  {
    code: "growth",
    tag: "SKEMA 02 · KATALOG & PENJUALAN",
    title: "Pertumbuhan & Toko Online",
    badge: "Paling sering dipilih",
    timeline: "Estimasi ± 2-3 minggu kerja",
    suitableFor:
      "Cocok untuk bisnis berkembang yang butuh katalog produk, toko online, atau sistem reservasi.",
    highlights: [
      "Susunan halaman bertingkat untuk banyak kategori layanan/produk",
      "Katalog produk, filter pencarian, atau alur booking terstruktur",
      "Panel admin ringkas untuk pembaruan konten dan harga secara mandiri",
      "Integrasi checkout WhatsApp, ongkos kirim, atau payment gateway",
      "Pendampingan penyesuaian tampilan hingga website siap digunakan",
    ],
    ctaLabel: "Konsultasi Skema Pertumbuhan",
    waMessage:
      "Halo JCPWebSolutions, saya ingin konsultasi mengenai pembuatan website Skema Pertumbuhan & Toko Online.",
    isFeatured: true,
  },
  {
    code: "custom",
    tag: "SKEMA 03 · SISTEM & WEB CUSTOM",
    title: "Custom & Terintegrasi",
    badge: "",
    timeline: "Menyesuaikan ruang lingkup",
    suitableFor:
      "Cocok untuk perusahaan, instansi, atau platform dengan alur kerja khusus dan integrasi sistem.",
    highlights: [
      "Perancangan arsitektur fitur custom mengikuti proses operasional Anda",
      "Dashboard admin, manajemen peran pengguna, atau portal mitra",
      "Integrasi API pihak ketiga, sistem internal, maupun database khusus",
      "Uji coba alur fungsional menyeluruh bersama tim sebelum rilis",
      "Panduan penggunaan sistem & opsi pendampingan pemeliharaan",
    ],
    ctaLabel: "Diskusikan Kebutuhan Custom",
    waMessage:
      "Halo JCPWebSolutions, saya ingin berdiskusi mengenai pembuatan website Skema Custom & Terintegrasi.",
    isFeatured: false,
  },
];

export const defaultFaqItems: readonly DefaultFaqItem[] = [
  {
    question: "Website seperti apa yang bisa dibuat JCPWebSolutions?",
    answer:
      "Kami mengerjakan website company profile, landing page promosi, toko online, booking dan reservasi, website portofolio, hingga website custom. Jenis website serta fiturnya disesuaikan dengan kebutuhan bisnis Anda.",
  },
  {
    question: "Apakah JCPWebSolutions melayani UMKM dan bisnis kecil?",
    answer:
      "Ya. Kami terbuka untuk berdiskusi dengan UMKM, bisnis, organisasi, maupun individu yang membutuhkan website.",
  },
  {
    question: "Bagaimana cara memulai pembuatan website?",
    answer:
      "Hubungi kami melalui WhatsApp dan ceritakan bisnis, tujuan website, serta fitur yang Anda butuhkan. Kami akan membahas cakupan dan langkah selanjutnya bersama Anda.",
  },
  {
    question: "Apakah website dapat dibuka melalui ponsel?",
    answer:
      "Ya. Website dirancang responsif agar tampil dan digunakan dengan nyaman di ponsel, tablet, maupun komputer.",
  },
  {
    question: "Berapa biaya pembuatan website?",
    answer:
      "Biaya bergantung pada jenis website, jumlah halaman, dan fitur yang dibutuhkan. Hubungi kami untuk berdiskusi dan mendapat gambaran biaya sesuai kebutuhan Anda.",
  },
];

export const defaultHomeProjects: readonly DefaultHomeProject[] = [
  {
    title: "Inn Oasis: Website akomodasi",
    category: "AKOMODASI · RESERVASI",
    badgeLabel: "WEBSITE REFERENSI · INN OASIS",
    description:
      "Referensi website penginapan dengan pencarian properti, pilihan kamar, dukungan dua bahasa, dan ajakan untuk bertanya.",
    href: "https://innoasisstay.com/",
    imageUrl: "/project-reference-innoasis.webp",
  },
  {
    title: "Jogja Creative Production: Company profile",
    category: "PRODUKSI VISUAL · BRANDING",
    badgeLabel: "WEBSITE REFERENSI · JOGJA CREATIVE PRODUCTION",
    description:
      "Referensi company profile kreatif dengan tipografi ekspresif, visual cahaya sinematik, dan navigasi yang ringkas.",
    href: "https://jogjacreativepro.com/",
    imageUrl: "/project-reference-jcp.png",
  },
  {
    title: "IDTC: Pusat pelatihan drone",
    category: "PELATIHAN | TEKNOLOGI DRONE",
    badgeLabel: "WEBSITE REFERENSI · IDTC",
    description:
      "Referensi website pelatihan drone profesional yang menampilkan program keselamatan penerbangan, fotogrametri dan pemetaan, serta dokumentasi udara di Yogyakarta.",
    href: "https://pelatihandronejogja.my.id/",
    imageUrl: "/project-reference-idtc.png",
  },
  {
    title: "Migas Training: Portal pelatihan",
    category: "PELATIHAN · MINYAK & GAS",
    badgeLabel: "WEBSITE REFERENSI · MIGAS TRAINING",
    description:
      "Referensi portal pelatihan profesional dengan navigasi program, layanan reliability, dan ajakan pendaftaran yang jelas.",
    href: "https://migastraining.duckdns.org/",
    imageUrl: "/project-reference-migas.png",
  },
  {
    title: "Jogpro Training Center: Katalog pelatihan",
    category: "PELATIHAN · PENGEMBANGAN SDM",
    badgeLabel: "WEBSITE REFERENSI · JOGPRO TRAINING CENTER",
    description:
      "Referensi situs training provider dengan pencarian pelatihan, jadwal kelas, dan akses cepat ke pembayaran.",
    href: "https://jogprotraining.my.id/",
    imageUrl: "/project-reference-jogpro.png",
  },
  {
    title: "Angelia Perfume: Toko parfum online",
    category: "TOKO ONLINE | PARFUM",
    badgeLabel: "WEBSITE REFERENSI · ANGELIA PERFUME",
    description:
      "Referensi toko parfum dengan pilihan decant dan full size, katalog merek, pencarian produk, dan alur belanja.",
    href: "https://angeliaperfume.com/",
    imageUrl: "/project-reference-angelia-perfume.png",
  },
  {
    title: "HILLSI Sleman: Platform pelatihan kerja",
    category: "PELATIHAN KERJA | SLEMAN",
    badgeLabel: "WEBSITE REFERENSI · HILLSI SLEMAN",
    description:
      "Referensi platform lembaga pelatihan kerja dengan pencarian kelas, kategori pelatihan, dan informasi koordinasi LPK di Kabupaten Sleman.",
    href: "https://hillsisleman.duckdns.org/",
    imageUrl: "/project-reference-hillsi-sleman.png",
  },
  {
    title: "JCP Digital Training: Platform pelatihan",
    category: "EDUKASI | PELATIHAN DIGITAL",
    badgeLabel: "WEBSITE REFERENSI · JCP DIGITAL TRAINING",
    description:
      "Referensi platform pelatihan dengan pencarian kelas, jadwal, in-house training, galeri kegiatan, dan pendaftaran peserta.",
    href: "https://jcpdigitaltraining.duckdns.org/",
    imageUrl: "/project-reference-jcp-digital-training.png",
  },
  {
    title: "FORKOM UMKM Kepuharjo: Direktori UMKM",
    category: "UMKM | KATALOG PRODUK",
    badgeLabel: "WEBSITE REFERENSI · FORKOM UMKM KEPUHARJO",
    description:
      "Referensi website komunitas UMKM dengan katalog produk dan layanan lokal, kategori usaha, serta informasi pelaku UMKM Kepuharjo.",
    href: "https://umkmkepuharjo.my.id/",
    imageUrl: "/project-reference-umkm-kepuharjo.png",
  },
  {
    title: "Kagama Digi: Website komunitas digital",
    category: "KOMUNITAS DIGITAL | INOVASI",
    badgeLabel: "WEBSITE REFERENSI · KAGAMA DIGI",
    description:
      "Referensi website komunitas alumni dengan program, dokumentasi kegiatan, struktur pengurus, dan pendaftaran anggota.",
    href: "https://kagamadigi.id/",
    imageUrl: "/project-reference-kagama-digi.png",
  },
  {
    title: "Jogja AI Solutions: Layanan AI",
    category: "TEKNOLOGI | SOLUSI AI",
    badgeLabel: "WEBSITE REFERENSI · JOGJA AI SOLUTIONS",
    description:
      "Referensi website layanan AI dengan visual digital yang kuat, ringkasan manfaat, akses ke layanan, dan ajakan konsultasi.",
    href: "https://jogjaaisolutions.my.id/",
    imageUrl: "/project-reference-jogja-ai-solutions.png",
  },
  {
    title: "Kopkamenwagama: Koperasi Alumni Menwa UGM",
    category: "KOPERASI | ALUMNI UGM",
    badgeLabel: "WEBSITE REFERENSI · KOPKAMENWAGAMA",
    description:
      "Referensi etalase koperasi untuk menemukan barang dan jasa, dengan pencarian produk, akses layanan, dan pendaftaran anggota.",
    href: "https://kopkamenwagama.duckdns.org/",
    imageUrl: "/project-reference-kopkamenwagama.png",
  },
  {
    title: "Jeep Funtrip Merapi: Website wisata",
    category: "WISATA | JELAJAH MERAPI",
    badgeLabel: "WEBSITE REFERENSI · JEEP FUNTRIP MERAPI",
    description:
      "Referensi website wisata dengan paket jeep, galeri perjalanan, artikel, pilihan destinasi, dan pemesanan melalui WhatsApp.",
    href: "https://jeepfuntripmerapi.duckdns.org/",
    imageUrl: "/project-reference-jeepfuntrip.png",
  },
  {
    title: "Telkom Indonesia: Company profile",
    category: "COMPANY PROFILE · TELEKOMUNIKASI",
    badgeLabel: "WEBSITE REFERENSI · TELKOM INDONESIA",
    description:
      "Referensi situs korporat dengan hero visual yang dominan, navigasi ke profil dan lini bisnis, serta akses ke informasi investor, berita, dan karier.",
    href: "https://www.telkom.co.id/",
    imageUrl: "/project-reference-telkom.png",
  },
  {
    title: "Erigo: Landing page promosi",
    category: "LANDING PAGE · FASHION",
    badgeLabel: "WEBSITE REFERENSI · ERIGO",
    description:
      "Referensi halaman promosi fashion dengan banner koleksi dan tombol belanja, dilanjutkan promo toko, produk baru, serta opsi pickup in store.",
    href: "https://erigostore.co.id/",
    imageUrl: "/project-reference-erigo.png",
  },
  {
    title: "Eiger Adventure: Toko online",
    category: "TOKO ONLINE · PERLENGKAPAN OUTDOOR",
    badgeLabel: "WEBSITE REFERENSI · EIGER ADVENTURE",
    description:
      "Referensi toko online dengan kategori perlengkapan, banner koleksi unggulan, promo, dan akses ke katalog produk outdoor.",
    href: "https://www.eigeradventure.com/",
    imageUrl: "/project-reference-eiger.png",
  },
  {
    title: "Declan Kulinari Nusantara: Booking restoran",
    category: "WEBSITE BOOKING & RESERVASI · RESTORAN",
    badgeLabel: "WEBSITE REFERENSI · DECLAN",
    description:
      "Referensi website restoran dengan menu, galeri, pilihan bahasa, serta akses untuk memesan menu dan melakukan reservasi meja.",
    href: "https://declan.id/",
    imageUrl: "/project-reference-declan.png",
  },
  {
    title: "Bale Ayu: Website custom restoran",
    category: "WEBSITE CUSTOM · KULINER",
    badgeLabel: "WEBSITE REFERENSI · BALE AYU",
    description:
      "Referensi website restoran dengan karakter visual khas, menu keluarga, reservasi meja, pemesanan online, dan pengalaman digital untuk keluarga.",
    href: "https://www.baleayu.com/",
    imageUrl: "/project-reference-baleayu.png",
  },
  {
    title: "DRH.co.id: Platform dokter hewan",
    category: "WEBSITE CUSTOM · LAYANAN HEWAN",
    badgeLabel: "WEBSITE REFERENSI · DRH.CO.ID",
    description:
      "Referensi platform layanan hewan dengan pencarian dokter, tanya-jawab keluhan, dan pengingat perawatan melalui WhatsApp.",
    href: "https://drh.co.id/",
    imageUrl: "/project-reference-drh.png",
  },
  {
    title: "Achmad Farizy: Website portofolio",
    category: "WEBSITE PORTOFOLIO · DEVELOPER",
    badgeLabel: "WEBSITE REFERENSI · ACHMAD FARIZY",
    description:
      "Referensi portofolio personal dengan perkenalan singkat, proyek pilihan, informasi jasa, dan ajakan untuk menghubungi pemiliknya.",
    href: "https://achfarizy.biz.id/",
    imageUrl: "/project-reference-achmad-farizy.png",
  },
];

export const defaultSiteSettings: SiteSettingsMap = {
  whatsapp_number: "6285600604388",
  whatsapp_display: "+62 856-0060-4388",
  email: "jogjacreativeproduction@gmail.com",
  studio_name: "Jogja Creative Production",
  address: "Yogyakarta, Indonesia",
  maps_url: "https://maps.app.goo.gl/dxHBpge1sCeYmigX8",
  office_hours: "Senin - Sabtu, 09.00 - 17.00 WIB",
  contact_heading: "Siap punya website untuk bisnis Anda?",
  contact_lead:
    "Ceritakan kebutuhan website Anda. Tim JCPWebSolutions siap membantu merencanakannya dari struktur hingga siap tayang.",
  cta_primary_label: "Konsultasi via WhatsApp",
};

export function normalizeWhatsAppDigits(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("0")) {
    return `62${digits.slice(1)}`;
  }
  return digits || defaultSiteSettings.whatsapp_number;
}

export function buildWhatsAppLink(phone: string, message?: string): string {
  const normalized = normalizeWhatsAppDigits(phone);
  if (!message) {
    return `https://wa.me/${normalized}`;
  }
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}
