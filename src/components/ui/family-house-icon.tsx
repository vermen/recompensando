export function FamilyHouseIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M8 45 50 12 92 45" />
      <path d="M18 42v48h64V42" />
      <circle cx="50" cy="52" r="7" />
      <circle cx="32" cy="64" r="6" />
      <circle cx="68" cy="64" r="6" />
      <path d="M32 70v20M68 70v20M50 59v31" />
    </svg>
  )
}
