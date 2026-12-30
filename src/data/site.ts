export const site = {
  name: "Dangseu Digital",
  tagline: "Produk digital praktis untuk UMKM, orang tua, dan kreator.",
  description:
    "Toko digital Dangseu Digital : template, e-book, worksheet, dan aplikasi siap pakai. File dikirim langsung setelah pembayaran dikonfirmasi.",
  waAdmin: "6285795483278",
  waAdminDisplay: "0857-9548-3278",
  email: "adangardiansyah666@gmail.com",
  socials: {
    instagram: "https://instagram.com/dangseu.digital",
    tiktok: "https://tiktok.com/@dangseu.digital",
    facebook: "https://www.facebook.com/1629073726945447",
    youtube: "https://youtube.com/@dangseu.digital",
  },
};

export type PaymentAccount = {
  id: string;
  type: "bank" | "ewallet";
  name: string;
  number: string;
  holder: string;
};

export const payments: PaymentAccount[] = [
  { id: "bca", type: "bank", name: "BCA", number: "2090663464", holder: "ADANG ARDIANSYAH" },
  { id: "seabank", type: "bank", name: "SeaBank", number: "901735083434", holder: "AI WINI NURAINI" },
  { id: "dana", type: "ewallet", name: "DANA", number: "085795483278", holder: "ADANG ARDIANSYAH" },
];
