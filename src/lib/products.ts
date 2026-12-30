import { query } from "@/lib/db";
import { requireAdmin } from "@/lib/supabase/session";
import type { Product } from "@/data/products";

type ProductRow = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  price: number;
  old_price: number | null;
  category: Product["category"];
  badge: string | null;
  gradient: string;
  emoji: string;
  features: string[];
  file_hint: string;
  active: boolean;
  file_path: string | null;
  file_name: string | null;
  file_size: number | null;
  file_type: string | null;
  preview_path: string | null;
  preview_name: string | null;
  preview_type: string | null;
};

export type ProductWithFiles = Product & {
  active: boolean;
  filePath: string | null;
  fileName: string | null;
  fileSize: number | null;
  fileType: string | null;
  previewPath: string | null;
  previewName: string | null;
  previewType: string | null;
};

function mapProduct(row: ProductRow): ProductWithFiles {
  return {
    slug: row.slug,
    name: row.name,
    tagline: row.tagline,
    description: row.description,
    price: row.price,
    oldPrice: row.old_price ?? undefined,
    category: row.category,
    badge: row.badge ?? undefined,
    gradient: row.gradient,
    emoji: row.emoji,
    features: row.features ?? [],
    fileHint: row.file_hint,
    active: row.active,
    filePath: row.file_path,
    fileName: row.file_name,
    fileSize: row.file_size,
    fileType: row.file_type,
    previewPath: row.preview_path,
    previewName: row.preview_name,
    previewType: row.preview_type,
  };
}

const columns =
  "slug,name,tagline,description,price,old_price,category,badge,gradient,emoji,features,file_hint,active,file_path,file_name,file_size,file_type,preview_path,preview_name,preview_type";

export async function getActiveProducts(): Promise<ProductWithFiles[]> {
  const { rows } = await query<ProductRow>(
    `select ${columns} from public.products where active = true order by created_at asc`,
  );
  return rows.map(mapProduct);
}

export async function getProductBySlug(slug: string): Promise<ProductWithFiles | null> {
  const { rows } = await query<ProductRow>(
    `select ${columns} from public.products where slug = $1 and active = true limit 1`,
    [slug],
  );
  return rows[0] ? mapProduct(rows[0]) : null;
}

export async function getAllProducts(): Promise<ProductWithFiles[]> {
  await requireAdmin();
  const { rows } = await query<ProductRow>(
    `select ${columns} from public.products order by created_at asc`,
  );
  return rows.map(mapProduct);
}
