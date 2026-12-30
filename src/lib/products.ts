import { createServerClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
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
};

function mapProduct(row: ProductRow): Product {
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
  };
}

const columns = "slug,name,tagline,description,price,old_price,category,badge,gradient,emoji,features,file_hint,active";

export async function getActiveProducts(): Promise<Product[]> {
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from("products")
    .select(columns)
    .eq("active", true)
    .order("created_at", { ascending: true });
  if (error) throw new Error(`Gagal memuat produk: ${error.message}`);
  return (data as ProductRow[]).map(mapProduct);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from("products")
    .select(columns)
    .eq("slug", slug)
    .eq("active", true)
    .maybeSingle();
  if (error) throw new Error(`Gagal memuat produk: ${error.message}`);
  return data ? mapProduct(data as ProductRow) : null;
}

export async function getAllProducts(): Promise<Product[]> {
  await requireAdmin();
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("products")
    .select(columns)
    .order("created_at", { ascending: true });
  if (error) throw new Error(`Gagal memuat produk: ${error.message}`);
  return (data as ProductRow[]).map(mapProduct);
}
