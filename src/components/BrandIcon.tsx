import Image from "next/image";

const brandIcons: Record<string, string> = {
  bca: "/brands/bca.png",
  seabank: "/brands/seabank.png",
  dana: "/brands/dana.png",
};

export default function BrandIcon({
  id,
  name,
  size = 20,
}: {
  id: string;
  name: string;
  size?: number;
}) {
  const src = brandIcons[id];
  if (!src) {
    return (
      <span
        className="grid place-items-center rounded bg-slate-200 text-[10px] font-bold text-slate-600"
        style={{ width: size, height: size }}
      >
        {name[0]}
      </span>
    );
  }
  return (
    <Image
      src={src}
      alt={`Logo ${name}`}
      width={size}
      height={size}
      className="shrink-0 rounded"
    />
  );
}
