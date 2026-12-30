const brandIcons: Record<string, string> = {
  bca: "/brands/bca.png",
  seabank: "/brands/seabank.png",
  dana: "/brands/dana.png",
  gopay: "/brands/gopay.svg",
};

const brandColors: Record<string, string> = {
  gopay: "bg-[#00AED6] text-white",
  ovo: "bg-[#4C3494] text-white",
  shopeepay: "bg-[#EE4D2D] text-white",
  linkaja: "bg-[#E31E25] text-white",
  mandiri: "bg-[#003D79] text-white",
  bri: "bg-[#00529C] text-white",
  bni: "bg-[#F15A23] text-white",
};

function normalize(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function resolveIcon(id: string, name: string) {
  const keys = [normalize(id), normalize(name)];
  for (const k of keys) {
    if (brandIcons[k]) return { src: brandIcons[k], color: brandColors[k] };
  }
  for (const k of Object.keys(brandIcons)) {
    if (keys.some((x) => x.includes(k) || k.includes(x))) {
      return { src: brandIcons[k], color: brandColors[k] };
    }
  }
  for (const k of Object.keys(brandColors)) {
    if (keys.some((x) => x.includes(k) || k.includes(x))) {
      return { src: null as string | null, color: brandColors[k] };
    }
  }
  return { src: null as string | null, color: "" };
}

export default function BrandIcon({
  id,
  name,
  size = 20,
}: {
  id: string;
  name: string;
  size?: number;
}) {
  const { src, color } = resolveIcon(id, name);
  if (!src) {
    return (
      <span
        className={`grid shrink-0 place-items-center rounded font-bold ${color || "bg-slate-200 text-slate-600"}`}
        style={{ width: size, height: size, fontSize: Math.max(9, size * 0.45) }}
        title={name}
      >
        {name.trim().slice(0, 2).toUpperCase()}
      </span>
    );
  }
  return (
    <img
      src={src}
      alt={`Logo ${name}`}
      width={size}
      height={size}
      className="shrink-0 rounded object-contain"
      style={{ width: size, height: size }}
    />
  );
}
