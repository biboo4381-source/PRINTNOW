import type { Locale } from "./config";

/**
 * Indonesian versions of the API's error messages. The English message stays the source text
 * (it is what tests and logs see); responses are translated when the request's language is "id".
 */
const ID_EXACT: Record<string, string> = {
  "We couldn't complete the payment. Please try again.": "Pembayaran tidak dapat diselesaikan. Silakan coba lagi.",
  "This file is empty.": "File ini kosong.",
  "File not found.": "File tidak ditemukan.",
  "The file is missing from storage.": "File tidak ditemukan di penyimpanan.",
  "This file is already part of another order. Please upload it again.": "File ini sudah dipakai di pesanan lain. Silakan unggah ulang.",
  "Your file is no longer available. Please upload it again.": "File Anda sudah tidak tersedia. Silakan unggah ulang.",
  "Your image needs to be uploaded again.": "Gambar Anda perlu diunggah ulang.",
  "We couldn't prepare this image for printing. Please try a different image.": "Gambar ini tidak dapat disiapkan untuk dicetak. Silakan coba gambar lain.",
  "We couldn't read this image. Please try a different file.": "Gambar ini tidak dapat dibaca. Silakan coba file lain.",
  "Something went wrong on our side. Please try again.": "Terjadi kesalahan pada sistem kami. Silakan coba lagi.",
  "The code does not match this order.": "Kode tidak sesuai dengan pesanan ini.",
  "We couldn't find an order with this code. Please check and try again.": "Pesanan dengan kode ini tidak ditemukan. Periksa kembali kodenya dan coba lagi.",
  "Please choose Black & White or Color.": "Silakan pilih Hitam Putih atau Berwarna.",
  "Please check the pages you selected.": "Periksa kembali halaman yang Anda pilih.",
  "This upload has already been used. Please upload the file again.": "Unggahan ini sudah dipakai. Silakan unggah file lagi.",
  "We couldn't find that upload. Please upload the file again.": "Unggahan tidak ditemukan. Silakan unggah file lagi.",
  "This device is not set up as a PRINTNOW kiosk.": "Perangkat ini belum diatur sebagai kios PRINTNOW.",
  "Not available.": "Tidak tersedia.",
  "Claim this order before downloading its files.": "Pesanan ini harus diambil oleh kios sebelum filenya diunduh.",
  "Claim this order before printing it.": "Pesanan ini harus diambil oleh kios sebelum dicetak.",
  "This order isn't being printed by this kiosk.": "Pesanan ini tidak sedang dicetak oleh kios ini.",
  "No file received.": "Tidak ada file yang diterima.",
  "Please upload a document first.": "Silakan unggah dokumen terlebih dahulu.",
  "This order has expired. Please start a new order.": "Pesanan ini sudah kedaluwarsa. Silakan buat pesanan baru.",
  "We couldn't create your order. Please try again.": "Pesanan Anda tidak dapat dibuat. Silakan coba lagi.",
  "Only unpaid orders can be cancelled.": "Hanya pesanan yang belum dibayar yang dapat dibatalkan.",
  "Order not found.": "Pesanan tidak ditemukan.",
  "This order can no longer be paid. Please start a new order.": "Pesanan ini tidak dapat dibayar lagi. Silakan buat pesanan baru.",
  "This PDF seems to be damaged and can't be opened.": "PDF ini tampaknya rusak dan tidak dapat dibuka.",
  "This PDF has no pages.": "PDF ini tidak memiliki halaman.",
  "This PDF is password-protected and can't be printed. Please remove the password and try again.":
    "PDF ini dilindungi kata sandi dan tidak dapat dicetak. Hapus kata sandinya, lalu coba lagi.",
  "This document can't be printed. Please contact support with your order reference.":
    "Dokumen ini tidak dapat dicetak. Silakan hubungi bantuan dan sebutkan nomor referensi pesanan Anda.",
  "Too many incorrect codes. Please wait a few minutes and try again.": "Terlalu banyak kode yang salah. Tunggu beberapa menit, lalu coba lagi.",
  "Invalid kiosk credentials.": "Kredensial kios tidak valid.",
  "Kiosk ID or key is incorrect.": "ID kios atau kunci kios salah.",
  "Unauthorized.": "Tidak diizinkan.",
  "Unknown kiosk.": "Kios tidak dikenal.",
  "This file type isn't supported. Please upload a PDF, JPG or PNG.": "Jenis file ini tidak didukung. Silakan unggah PDF, JPG, atau PNG.",
  "The upload didn't finish. Please try uploading the file again.": "Unggahan belum selesai. Silakan unggah ulang file Anda.",
  "This order hasn't been paid yet.": "Pesanan ini belum dibayar.",
  "This order is already being printed.": "Pesanan ini sedang dicetak.",
  "This order has already been printed.": "Pesanan ini sudah dicetak.",
  "This order could not be printed. Please contact support.": "Pesanan ini tidak dapat dicetak. Silakan hubungi bantuan.",
  "This collection code has expired.": "Kode pengambilan ini sudah kedaluwarsa.",
  "This order was cancelled.": "Pesanan ini telah dibatalkan.",
  "This order can't be printed right now.": "Pesanan ini tidak dapat dicetak saat ini.",
  "This document has no printable pages.": "Dokumen ini tidak memiliki halaman yang dapat dicetak.",
  "Enter the pages to print, for example 1-3, 5.": "Masukkan halaman yang akan dicetak, misalnya 1-3, 5.",
  "Use only numbers, commas and dashes, for example 1-3, 5.": "Gunakan hanya angka, koma, dan tanda hubung, misalnya 1-3, 5.",
  "There is an extra comma in your page list.": "Ada koma berlebih di daftar halaman Anda.",
  "Invalid image adjustment.": "Pengaturan gambar tidak valid.",
  "Rotation must be 0, 90, 180 or 270 degrees.": "Rotasi harus 0, 90, 180, atau 270 derajat.",
  "Invalid crop.": "Potongan gambar tidak valid.",
  "Invalid size or position.": "Ukuran atau posisi tidak valid.",
};

const ID_PATTERNS: [RegExp, string][] = [
  [/^This file is larger than (\d+) MB\.$/, "File ini lebih besar dari $1 MB."],
  [/^This image is too large \((\d+) megapixels\)\. Please use an image under (\d+) megapixels\.$/, "Gambar ini terlalu besar ($1 megapiksel). Gunakan gambar di bawah $2 megapiksel."],
  [/^Copies must be between (\d+) and (\d+)\.$/, "Jumlah salinan harus antara $1 dan $2."],
  [/^Each order can contain (\d+) document\. Please place a separate order for each file\.$/, "Setiap pesanan hanya berisi $1 dokumen. Buat pesanan terpisah untuk setiap file."],
  [/^This PDF has more than (\d+) pages\.$/, "PDF ini memiliki lebih dari $1 halaman."],
  [/^"(.+)" is not a valid page number\.$/, "“$1” bukan nomor halaman yang valid."],
  [/^Page (\d+) doesn't exist\. This document has (\d+) pages?\.$/, "Halaman $1 tidak ada. Dokumen ini berisi $2 halaman."],
  [/^"(.+)" is not a valid page range\.$/, "“$1” bukan rentang halaman yang valid."],
  [/^"(.+)" goes backwards\. Write it as (\d+-\d+)\.$/, "“$1” terbalik. Tulis sebagai $2."],
];

export function translateServerMessage(locale: Locale, message: string): string {
  if (locale !== "id") return message;
  if (message in ID_EXACT) return ID_EXACT[message];
  for (const [re, out] of ID_PATTERNS) if (re.test(message)) return message.replace(re, out);
  return message;
}

/** Rewrites `{ error: { message } }` of a JSON error response into the given language. */
export async function localizeErrorResponse(res: Response, locale: Locale): Promise<Response> {
  if (locale === "en" || res.ok || !res.headers.get("content-type")?.includes("application/json")) return res;
  try {
    const body = await res.clone().json();
    if (!body?.error?.message) return res;
    const message = translateServerMessage(locale, body.error.message);
    if (message === body.error.message) return res;
    const headers = new Headers(res.headers);
    headers.delete("content-length");
    return new Response(JSON.stringify({ ...body, error: { ...body.error, message } }), { status: res.status, headers });
  } catch {
    return res;
  }
}
