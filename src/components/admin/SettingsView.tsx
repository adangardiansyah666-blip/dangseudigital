"use client";

import { useState } from "react";
import type { SiteSettings } from "@/lib/settings";
import SettingsFormModal from "./SettingsFormModal";
import { PencilIcon } from "@/components/icons";

export default function SettingsView({ settings }: { settings: SiteSettings }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
      >
        <PencilIcon className="size-4" /> Edit Pengaturan
      </button>
      <SettingsFormModal
        key={open ? "open" : "closed"}
        open={open}
        settings={settings}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
