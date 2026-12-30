"use server";

import { query } from "@/lib/db";
import { requireAdmin } from "@/lib/supabase/session";
import { createAdminClient } from "@/lib/supabase/admin";
import type { OrderStatus } from "@/lib/orders";

const ALLOWED_CATEGORIES = ["template", "ebook", "worksheet", "aplikasi", "bundle"];
const ALLOWED_STATUS: OrderStatus[] = ["baru", "dibayar", "dikirim", "batal"];
const MAX_FILE = 25 * 1024 * 1024;
const MAX_PREVIEW = 15 * 1024 * 1024;

export type OrderInput = {
  orderCode?: string;
  productSlug: string;
  productName: string;
  qty: number;
  amount: number;
  customerName: string;
  customerContact: string;
  paymentMethod: string;
  note: string;
  status: OrderStatus;
};

function makeOrderCode() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const stamp = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `INV-${stamp}-${rand}`;
}

function cleanFileName(name: string) {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-120) || "file";
}

function publicPreviewUrl(path: string) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL!.replace(/\/$/, "");
  return `${base}/storage/v1/object/public/produk-preview/${path}`;
}

async function uploadFile(bucket: "produk-file" | "produk-preview", slug: string, file: File, maxSize: number) {
  if (file.size > maxSize) throw new Error(`Ukuran ${file.name} terlalu besar (maks ${Math.round(maxSize / 1024 / 1024)} MB).`);
  const buffer = Buffer.from(await file.arrayBuffer());
  const path = `${slug}/${Date.now()}-${cleanFileName(file.name)}`;
  const supabase = createAdminClient();
  const { error } = await supabase.storage.from(bucket).upload(path, buffer, {
    contentType: file.type || "application/octet-stream",
    upsert: true,
  });
  if (error) throw new Error(`Gagal upload ke Storage : ${error.message}`);
  return { path, buffer, contentType: file.type || "application/octet-stream" };
}

export async function saveProductForm(formData: FormData, isEdit: boolean) {
  await requireAdmin();
  const get = (k: string) => String(formData.get(k) ?? "").trim();
  const slug = get("slug").toLowerCase();
  const name = get("name");
  if (!/^[a-z0-9-]+$/.test(slug)) {
    return { ok: false as const, error: "Slug hanya boleh huruf kecil, angka, dan tanda hubung." };
  }
  if (!name) return { ok: false as const, error: "Nama produk wajib diisi." };

  const price = Math.max(0, Number(get("price")) || 0);
  const oldPriceRaw = get("oldPrice");
  const oldPrice = oldPriceRaw ? Math.max(0, Number(oldPriceRaw)) : null;
  const category = ALLOWED_CATEGORIES.includes(get("category")) ? get("category") : "template";
  const badge = get("badge") || null;
  const gradient = get("gradient") || "from-emerald-500 to-teal-700";
  const emoji = get("emoji") || "📦";
  const features = get("features").split("\n").map((s) => s.trim()).filter(Boolean);
  const fileHint = get("fileHint");
  const active = formData.get("active") === "true";

  const original = formData.get("originalFile");
  const preview = formData.get("previewFile");
  const originalFile = original instanceof File && original.size > 0 ? original : null;
  const previewFile = preview instanceof File && preview.size > 0 ? preview : null;

  try {
    let file_path: string | null = null;
    let file_name: string | null = null;
    let file_size: number | null = null;
    let file_type: string | null = null;
    let preview_path: string | null = null;
    let preview_name: string | null = null;
    let preview_type: string | null = null;

    const supabase = createAdminClient();

    if (isEdit) {
      const { rows } = await query<{
        file_path: string | null;
        file_name: string | null;
        file_size: number | null;
        file_type: string | null;
        preview_path: string | null;
        preview_name: string | null;
        preview_type: string | null;
      }>(`select file_path,file_name,file_size,file_type,preview_path,preview_name,preview_type from public.products where slug = $1`, [slug]);
      const old = rows[0];
      if (old) {
        file_path = old.file_path;
        file_name = old.file_name;
        file_size = old.file_size;
        file_type = old.file_type;
        preview_path = old.preview_path;
        preview_name = old.preview_name;
        preview_type = old.preview_type;
      }
    }

    if (originalFile) {
      const up = await uploadFile("produk-file", slug, originalFile, MAX_FILE);
      if (file_path && file_path !== up.path) {
        await supabase.storage.from("produk-file").remove([file_path]);
      }
      file_path = up.path;
      file_name = originalFile.name;
      file_size = originalFile.size;
      file_type = up.contentType;
    }

    const previewable = (t: string) =>
      t.startsWith("image/") || t === "application/pdf";

    if (previewFile) {
      const up = await uploadFile("produk-preview", slug, previewFile, MAX_PREVIEW);
      if (preview_path && preview_path !== up.path) {
        await supabase.storage.from("produk-preview").remove([preview_path]);
      }
      preview_path = up.path;
      preview_name = previewFile.name;
      preview_type = up.contentType;
    } else if (originalFile && previewable(originalFile.type)) {
      // Otomatis jadikan file asli (PDF/gambar) sebagai pratinjau publik
      const up = await uploadFile("produk-preview", slug, originalFile, MAX_PREVIEW);
      if (preview_path && preview_path !== up.path) {
        await supabase.storage.from("produk-preview").remove([preview_path]);
      }
      preview_path = up.path;
      preview_name = originalFile.name;
      preview_type = up.contentType;
    }

    if (isEdit) {
      await query(
        `update public.products set
          name=$2, tagline=$3, description=$4, price=$5, old_price=$6, category=$7,
          badge=$8, gradient=$9, emoji=$10, features=$11, file_hint=$12, active=$13,
          file_path=$14, file_name=$15, file_size=$16, file_type=$17,
          preview_path=$18, preview_name=$19, preview_type=$20, updated_at=now()
         where slug=$1`,
        [
          slug, name, get("tagline"), get("description"), price, oldPrice, category,
          badge, gradient, emoji, features, fileHint, active,
          file_path, file_name, file_size, file_type,
          preview_path, preview_name, preview_type,
        ],
      );
    } else {
      await query(
        `insert into public.products
          (slug,name,tagline,description,price,old_price,category,badge,gradient,emoji,features,file_hint,active,
           file_path,file_name,file_size,file_type,preview_path,preview_name,preview_type)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20)`,
        [
          slug, name, get("tagline"), get("description"), price, oldPrice, category,
          badge, gradient, emoji, features, fileHint, active,
          file_path, file_name, file_size, file_type,
          preview_path, preview_name, preview_type,
        ],
      );
    }

    return {
      ok: true as const,
      slug,
      previewUrl: preview_path ? publicPreviewUrl(preview_path) : null,
    };
  } catch (e) {
    return { ok: false as const, error: (e as Error).message };
  }
}

export async function getProductFileUrl(slug: string): Promise<string | null> {
  await requireAdmin();
  const { rows } = await query<{ file_path: string | null }>(
    `select file_path from public.products where slug = $1`,
    [slug],
  );
  const path = rows[0]?.file_path;
  if (!path) return null;
  const supabase = createAdminClient();
  const { data } = await supabase.storage.from("produk-file").createSignedUrl(path, 3600);
  return data?.signedUrl ?? null;
}

export async function saveSiteSettings(input: {
  name: string;
  tagline: string;
  description: string;
  waAdmin: string;
  waAdminDisplay: string;
  email: string;
  socials: Record<string, string>;
  payments: { id: string; type: "bank" | "ewallet"; name: string; number: string; holder: string }[];
}) {
  await requireAdmin();
  const name = input.name.trim();
  const waAdmin = input.waAdmin.replace(/\D/g, "");
  if (!name || !waAdmin) {
    return { ok: false as const, error: "Nama toko dan nomor WA admin wajib diisi." };
  }
  try {
    await query(
      `update public.site_settings set
        name=$1, tagline=$2, description=$3, wa_admin=$4, wa_admin_display=$5,
        email=$6, socials=$7::jsonb, payments=$8::jsonb, updated_at=now()
       where id=1`,
      [
        name,
        input.tagline.trim(),
        input.description.trim(),
        waAdmin,
        input.waAdminDisplay.trim(),
        input.email.trim(),
        JSON.stringify(input.socials),
        JSON.stringify(input.payments),
      ],
    );
    return { ok: true as const };
  } catch (e) {
    return { ok: false as const, error: (e as Error).message };
  }
}

export async function deleteProduct(slug: string) {
  await requireAdmin();
  try {
    const { rows } = await query<{ file_path: string | null; preview_path: string | null }>(
      `select file_path, preview_path from public.products where slug = $1`,
      [slug],
    );
    await query(`delete from public.products where slug = $1`, [slug]);
    const supabase = createAdminClient();
    if (rows[0]?.file_path) {
      await supabase.storage.from("produk-file").remove([rows[0].file_path]);
    }
    if (rows[0]?.preview_path) {
      await supabase.storage.from("produk-preview").remove([rows[0].preview_path]);
    }
    return { ok: true as const };
  } catch (e) {
    return {
      ok: false as const,
      error: (e as Error).message.includes("foreign key")
        ? "Produk sudah memiliki pesanan. Nonaktifkan produk ini saja."
        : (e as Error).message,
    };
  }
}

export async function saveOrder(input: OrderInput, isEdit: boolean) {
  await requireAdmin();
  if (!ALLOWED_STATUS.includes(input.status)) {
    return { ok: false as const, error: "Status tidak valid." };
  }
  const productSlug = input.productSlug.trim();
  const customerName = input.customerName.trim();
  if (!customerName || !productSlug) {
    return { ok: false as const, error: "Nama pemesan dan produk wajib diisi." };
  }
  const payload = [
    productSlug,
    input.productName.trim(),
    Math.max(1, Number(input.qty) || 1),
    Math.max(0, Number(input.amount) || 0),
    customerName,
    input.customerContact.trim(),
    input.paymentMethod.trim(),
    input.note.trim() || null,
    input.status,
  ];
  try {
    if (isEdit) {
      if (!input.orderCode) return { ok: false as const, error: "Kode pesanan tidak ditemukan." };
      await query(
        `update public.orders set
          product_slug=$1, product_name=$2, qty=$3, amount=$4, customer_name=$5,
          customer_contact=$6, payment_method=$7, note=$8, status=$9
         where order_code=$10`,
        [...payload, input.orderCode],
      );
      return { ok: true as const, orderCode: input.orderCode };
    }
    const order_code = makeOrderCode();
    await query(
      `insert into public.orders
        (order_code,product_slug,product_name,qty,amount,customer_name,customer_contact,payment_method,note,status)
       values ($10,$1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [...payload, order_code],
    );
    return { ok: true as const, orderCode: order_code };
  } catch (e) {
    return { ok: false as const, error: (e as Error).message };
  }
}

export async function deleteOrder(orderCode: string) {
  await requireAdmin();
  try {
    await query(`delete from public.orders where order_code = $1`, [orderCode]);
    return { ok: true as const };
  } catch (e) {
    return { ok: false as const, error: (e as Error).message };
  }
}

export async function updateOrderStatusAction(orderCode: string, status: OrderStatus) {
  await requireAdmin();
  if (!ALLOWED_STATUS.includes(status)) return { ok: false as const, error: "Status tidak valid." };
  try {
    await query(`update public.orders set status = $1 where order_code = $2`, [status, orderCode]);
    return { ok: true as const };
  } catch (e) {
    return { ok: false as const, error: (e as Error).message };
  }
}
