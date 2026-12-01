export function PlaceholderPage({ title }: { title: string }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-ink px-6 text-center text-cream">
      <h1 className="text-4xl font-extrabold text-white sm:text-5xl">{title}</h1>
      <p className="text-lg font-semibold text-gold">Próximamente</p>
    </main>
  )
}
