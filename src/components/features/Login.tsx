import { FamilyHouseIcon } from '@/components/ui/family-house-icon'

export function Login() {
  return (
    <main className="min-h-screen bg-ink text-cream">
      <div className="grid min-h-screen grid-cols-1 md:grid-cols-[1.05fr_1fr]">
        <section className="relative overflow-hidden bg-[url('/images/familia-backdrop.png')] bg-cover bg-top px-6 py-10 sm:px-10 md:px-14 md:py-14">
          <div className="absolute inset-0 bg-gradient-to-b from-ink/40 via-ink/70 to-ink" />
          <div className="relative flex min-h-[240px] flex-col justify-between gap-10 md:min-h-0">
            <div className="flex items-center gap-3">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-gold/15">
                <FamilyHouseIcon className="size-7 text-gold" />
              </span>
              <span className="text-lg font-semibold tracking-wide text-gold">
                Familia Ayala
              </span>
            </div>

            <div>
              <h1 className="max-w-xl text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
                El día de cada familia, compartido en un solo lugar.
              </h1>
              <p className="mt-4 max-w-lg text-base leading-relaxed text-white/80 sm:text-lg">
                Publicá logros, gestioná puntos y manteni a la familia cerca,
                desde una sola pantalla.
              </p>
            </div>

            <p className="text-sm text-gold/90">
              Familia Ayala · Puntos • Recompensas • Hábitos • Convivencia
            </p>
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
