import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { FamilyHouseIcon } from '@/components/ui/family-house-icon'
import { Input } from '@/components/ui/input'

type LoginState = { email: string; password: string }

export function Login() {
  const [values, setValues] = useState<LoginState>({ email: '', password: '' })

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    window.location.assign('/?login=ok')
  }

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
            <h2 className="text-3xl font-extrabold tracking-tight text-white">
              Iniciar sesión
            </h2>
            <p className="mt-2 text-sm text-white/60">
              Ingresá para ver el día de hoy.
            </p>

            <form className="mt-8" onSubmit={handleSubmit}>
              <label
                htmlFor="email"
                className="text-xs font-bold tracking-wide text-white/60"
              >
                EMAIL
              </label>
              <Input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="tu@email.com"
                value={values.email}
                onChange={(event) =>
                  setValues((current) => ({ ...current, email: event.target.value }))
                }
                className="mt-2 border-gold/30 bg-panel text-cream placeholder:text-white/40"
              />

              <label
                htmlFor="password"
                className="mt-5 block text-xs font-bold tracking-wide text-white/60"
              >
                CONTRASEÑA
              </label>
              <Input
                id="password"
                name="password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="••••••••"
                value={values.password}
                onChange={(event) =>
                  setValues((current) => ({ ...current, password: event.target.value }))
                }
                className="mt-2 border-gold/30 bg-panel text-cream placeholder:text-white/40"
              />

              <div className="mt-3 text-right">
                <span className="text-sm font-bold text-gold">
                  ¿Olvidaste tu contraseña?
                </span>
              </div>

              <Button
                type="submit"
                className="mt-6 w-full rounded-2xl bg-gold font-extrabold text-ink hover:bg-gold/90"
              >
                Iniciar sesión
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-white/60">
              ¿Te invitó la familia?{' '}
              <span className="font-bold text-gold">Activá tu cuenta</span>
            </p>
          </div>
        </section>
      </div>
    </main>
  )
}
