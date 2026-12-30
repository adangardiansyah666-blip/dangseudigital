export default function LogoMark({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-label="Logo Dangseu Digital">
      <rect x="4" y="4" width="56" height="56" rx="16" fill="#059669" />

      {/* D pertama */}
      <path
        transform="translate(-7.3,4.9) scale(0.85)"
        fill="#ffffff"
        fillRule="evenodd"
        clipRule="evenodd"
        d="M18 16H28C37.6 16 45 22.9 45 32C45 41.1 37.6 48 28 48H18V16ZM26 24H28.5C33.2 24 36.5 27.3 36.5 32C36.5 36.7 33.2 40 28.5 40H26V24Z"
      />
      {/* D kedua */}
      <path
        transform="translate(14.7,6.9) scale(0.85)"
        fill="#6ee7b7"
        fillRule="evenodd"
        clipRule="evenodd"
        d="M18 16H28C37.6 16 45 22.9 45 32C45 41.1 37.6 48 28 48H18V16ZM26 24H28.5C33.2 24 36.5 27.3 36.5 32C36.5 36.7 33.2 40 28.5 40H26V24Z"
      />
      {/* kilau */}
      <path
        fill="#fbbf24"
        d="M50 6L51.6 9.9L55.5 11.5L51.6 13.1L50 17L48.4 13.1L44.5 11.5L48.4 9.9L50 6Z"
      />
    </svg>
  );
}
