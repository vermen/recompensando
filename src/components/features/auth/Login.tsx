import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { Eye, EyeOff, Heart, Lock, LogIn, Mail, Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { setRememberPreference, supabase } from '@/lib/supabase'

type LoginState = { email: string; password: string }

function FamilyHouseIcon() {
  return (
    <svg
      width="92"
      height="92"
      viewBox="0 0 120 120"
      fill="none"
      stroke="#FFC540"
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 56 60 12l48 44" />
      <path d="M22 52v56h76V52" />
      <path d="M60 40c-4-7-14-5-14 3 0 7 14 15 14 15s14-8 14-15c0-8-10-10-14-3Z" />
      <circle cx="38" cy="84" r="5" />
      <circle cx="52" cy="88" r="5" />
      <circle cx="68" cy="88" r="5" />
      <circle cx="82" cy="84" r="5" />
      <path d="M30 108c1-9 4-14 8-14s7 5 8 14M44 110c1-10 4-16 8-16s7 6 8 16M62 110c1-10 4-16 8-16s7 6 8 16M76 108c1-9 4-14 8-14s7 5 8 14" />
    </svg>
  )
}

function MountainLine() {
  return (
    <svg
      viewBox="0 0 520 70"
      className="mt-8 h-16 w-full"
      fill="none"
      stroke="#FFC540"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <path d="M0 62 90 30l52 20 74-44 70 48 56-26 72 34 106-18" />
      <path d="M0 68h520" stroke="rgba(126,184,222,.35)" />
    </svg>
  )
}

export function Login() {
  const navigate = useNavigate()
  const [values, setValues] = useState<LoginState>({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setSubmitting(true)
    setRememberPreference(remember)

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: values.email.trim(),
      password: values.password,
    })

    setSubmitting(false)

    if (signInError) {
      setError(signInError.message)
      return
    }

    navigate('/')
  }

  return (
    <main className="auth-page">
      <div className="auth-page__grid">
        <section className="auth-page__brand-panel">
          <div className="relative flex flex-col items-center gap-4">
            <FamilyHouseIcon />
            <h1 className="auth-page__title text-white">
              <span className="text-[#FFC540]">Recompensando</span>
            </h1>
            <div className="flex w-full max-w-[520px] items-center gap-4">
              <span className="h-px flex-1 bg-[#FFC540]" />
              <span className="text-[13px] font-semibold tracking-[0.32em] text-[#FFC540]">
                RECOMPENSAS EN FAMILIA
              </span>
              <span className="h-px flex-1 bg-[#FFC540]" />
            </div>
          </div>

          <div className="font-serif relative max-w-[560px] text-[clamp(18px,2vw,30px)] italic leading-[1.35] text-white">
            <p className="m-0">Pequeñas acciones,</p>
            <p className="m-0">grandes recompensas,</p>
            <p className="m-0">en un hogar que crece en</p>
            <p className="m-0 text-[#FFC540]">
              unidad
              <svg
                viewBox="0 0 220 18"
                className="mt-1 h-3 w-[220px]"
                fill="none"
                stroke="#FFC540"
                strokeWidth="3"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M4 12C60 2 150 2 216 10" />
              </svg>
            </p>
          </div>

          <div className="relative grid w-full max-w-[720px] grid-cols-3 gap-3">
            <div className="flex flex-col items-center gap-2 border-r border-[#FFC540]/70 px-2">
              <Star className="size-9 text-[#FFC540]" fill="#FFC540" />
              <span className="text-xs font-semibold leading-tight">
                Motiva buenos hábitos
              </span>
            </div>
            <div className="flex flex-col items-center gap-2 border-r border-[#FFC540]/70 px-2">
              <svg viewBox="0 0 40 40" className="size-9" fill="#FFC540" aria-hidden="true">
                <rect x="4" y="24" width="6" height="12" rx="1" />
                <rect x="14" y="16" width="6" height="20" rx="1" />
                <rect x="24" y="8" width="6" height="28" rx="1" />
              </svg>
              <span className="text-xs font-semibold leading-tight">
                Reconoce el esfuerzo
              </span>
            </div>
            <div className="flex flex-col items-center gap-2 px-2">
              <Heart className="size-9 text-[#FFC540]" fill="#FFC540" />
              <span className="text-xs font-semibold leading-tight">
                Fortalece la convivencia
              </span>
            </div>
          </div>
        </section>

        <section className="auth-page__form-panel">
          <div className="auth-page__card">
            <div className="text-center">
              <h2 className="m-0 text-[clamp(38px,4vw,58px)] font-extrabold leading-tight text-white">
                Bienvenido
              </h2>
              <p className="mt-2 text-[17px] text-[#D7E6F2]">
                Inicia sesión en tu plataforma familiar
              </p>
              <div className="mx-auto mt-5 h-[3px] w-40 rounded-full bg-gradient-to-r from-transparent via-[#FFC540] to-transparent" />
            </div>

            <form className="mt-8" onSubmit={handleSubmit}>
              <div className="flex items-center gap-4 rounded-full border border-[#7EB8DE]/60 bg-[#0D2740]/60 px-6 py-4">
                <Mail className="size-6 shrink-0 text-[#D7E6F2]" />
                <Input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="Correo electrónico"
                  value={values.email}
                  onChange={(event) =>
                    setValues((current) => ({ ...current, email: event.target.value }))
                  }
                  className="!h-auto !border-0 !bg-transparent !p-0 !text-lg !text-white focus-visible:!ring-0 focus-visible:!ring-offset-0"
                />
              </div>

              <div className="mt-4 flex items-center gap-4 rounded-full border border-[#7EB8DE]/60 bg-[#0D2740]/60 px-6 py-4">
                <Lock className="size-6 shrink-0 text-[#D7E6F2]" />
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="Contraseña"
                  value={values.password}
                  onChange={(event) =>
                    setValues((current) => ({ ...current, password: event.target.value }))
                  }
                  className="!h-auto !border-0 !bg-transparent !p-0 !text-lg !text-white focus-visible:!ring-0 focus-visible:!ring-offset-0"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  className="shrink-0 rounded-full text-[#D7E6F2] transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFC540]"
                >
                  {showPassword ? (
                    <EyeOff className="size-6" aria-hidden="true" />
                  ) : (
                    <Eye className="size-6" aria-hidden="true" />
                  )}
                </button>
              </div>

              <div className="mt-5 flex items-center">
                <label className="flex items-center gap-2 text-sm text-[#D7E6F2]">
                  <input
                    type="checkbox"
                    className="size-5 accent-[#FFC540]"
                    checked={remember}
                    onChange={(event) => setRemember(event.target.checked)}
                  />
                  Recordarme
                </label>
              </div>

              {error && (
                <p role="alert" className="mt-4 text-sm font-semibold text-[#FF9B9B]">
                  {error}
                </p>
              )}

              <Button
                type="submit"
                disabled={submitting}
                className="!mt-8 !h-auto !w-full !rounded-full !bg-[linear-gradient(180deg,#FFD45E,#E8A90C)] !px-6 !py-4 !text-xl !font-extrabold !text-[#0A1A2B] !shadow-[0_10px_28px_-8px_rgba(255,196,64,0.65)] hover:!brightness-105"
              >
                <LogIn className="size-6" />
                {submitting ? 'Iniciando sesión…' : 'Iniciar Sesión'}
              </Button>
            </form>

            <MountainLine />
          </div>
        </section>
      </div>
    </main>
  )
}
