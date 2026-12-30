export default function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="32" height="32" rx="8" fill="#18181B" />
      <rect x="6.5" y="18" width="4" height="7" rx="1.5" fill="#A8A29E" />
      <rect x="13.5" y="13" width="4" height="12" rx="1.5" fill="#FAF9F6" />
      <rect x="20.5" y="8" width="4" height="17" rx="1.5" fill="#14B8A6" />
      <circle cx="22.5" cy="5.5" r="1.75" fill="#14B8A6" />
    </svg>
  );
}
