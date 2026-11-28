export function Login() {
  return (
    <main className="min-h-screen bg-ink text-cream">
      <div className="grid min-h-screen grid-cols-1 md:grid-cols-[1.05fr_1fr]">
        <section className="relative overflow-hidden bg-[url('/images/familia-backdrop.png')] bg-cover bg-top px-6 py-10 text-gold sm:px-10 md:px-14 md:py-14">
          <div className="absolute inset-0 bg-gradient-to-b from-ink/40 via-ink/70 to-ink" />
          <div className="relative flex min-h-[240px] flex-col justify-between md:min-h-0">
            <div>Familia Ayala</div>
            <div />
            <div />
          </div>
        </section>

        <section className="flex items-center justify-center px-6 py-10 sm:px-10 md:px-14">
          <div className="w-full max-w-md">
            <div>Iniciar sesión</div>
          </div>
        </section>
      </div>
    </main>
  )
}
