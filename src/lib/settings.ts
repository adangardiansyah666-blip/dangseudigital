import { cache } from "react";
import { query } from "@/lib/db";
import { site, payments as defaultPayments, type PaymentAccount } from "@/data/site";

export type SiteSettings = typeof site & {
  payments: PaymentAccount[];
};

const fallback: SiteSettings = { ...site, payments: defaultPayments };

type SettingsRow = {
  name: string;
  tagline: string;
  description: string;
  wa_admin: string;
  wa_admin_display: string;
  email: string;
  socials: Record<string, string>;
  payments: PaymentAccount[];
};

export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  try {
    const { rows } = await query<SettingsRow>(
      `select name, tagline, description, wa_admin, wa_admin_display, email, socials, payments
       from public.site_settings where id = 1 limit 1`,
    );
    const r = rows[0];
    if (!r) return fallback;
    return {
      name: r.name || fallback.name,
      tagline: r.tagline || fallback.tagline,
      description: r.description || fallback.description,
      waAdmin: r.wa_admin || fallback.waAdmin,
      waAdminDisplay: r.wa_admin_display || fallback.waAdminDisplay,
      email: r.email || fallback.email,
      socials: { ...fallback.socials, ...(r.socials || {}) },
      payments: Array.isArray(r.payments) && r.payments.length ? r.payments : fallback.payments,
    };
  } catch {
    return fallback;
  }
});
