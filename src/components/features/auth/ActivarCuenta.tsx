import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { Check, Eye, EyeOff, Lock, Mail, Tag, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { FamilyHouseIcon } from '@/components/ui/family-house-icon'

type ActivationState = {
  code: string
  email: string
  password: string
  accepted: boolean
}

export function ActivarCuenta() {
  const navigate = useNavigate()
  const [values, setValues] = useState<ActivationState>({
    code: '7 K 4 P 9',
    email: 'dipaduor@gmail.com',
    password: '',
    accepted: false,
  })
  const [showPassword, setShowPassword] = useState(false)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    navigate('/login')
  }

  const update = (key: keyof ActivationState, value: string | boolean) => {
    setValues((current) => ({ ...current, [key]: value }))
  }

  return (
    <main className="auth-page activation-page">
      <div className="activation-page__backdrop" />
      <div className="activation-page__veil" />

      <div className="activation-page__content">
        <header className="activation-brand">
          <FamilyHouseIcon className="size-16 text-[#FFC540] drop-shadow-[0_0_12px_rgba(255,196,64,0.55)] sm:size-20" />
          <div>
            <h1 className="activation-brand__title">
              Familia <span className="text-[#FFC540]">Ayala</span>
            </h1>
            <div className="activation-brand__tagline">
              <span />
              RECOMPENSAS EN FAMILIA
              <span />
            </div>
          </div>
        </header>

        <section className="activation-card">
          <div className="activation-card__badge" aria-hidden="true">
            <Mail className="size-12 text-[#FFC540] sm:size-14" strokeWidth={1.8} />
            <span className="activation-card__check">
              <Check className="size-4" strokeWidth={3.5} />
            </span>
          </div>

          <h2 className="activation-card__title">
            Activa <span className="text-[#FFC540]">tu cuenta</span>
          </h2>
          <p className="activation-card__lead">
            ¡Estás a un paso de unirte a Familia Ayala!
          </p>
          <p className="activation-card__hint">
            Te enviamos un código de verificación a tu correo electrónico.
            Ingresa el código y crea tu contraseña para activar tu cuenta.
          </p>

          <div className="activation-inviter">
            <span className="activation-inviter__avatar">
              <Users className="size-7" />
            </span>
            <span className="activation-inviter__text">
              <span className="activation-inviter__label">Te invitó a unirse</span>
              <strong>Mamá (Diana Ayala)</strong>
            </span>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="activation-field">
              <label htmlFor="activation-code" className="activation-field__label">
                <Tag className="size-5 text-[#FFC540]" />
                Código de verificación
              </label>
              <div className="activation-field__control">
                <input
                  id="activation-code"
                  name="code"
                  type="text"
                  required
                  autoComplete="off"
                  value={values.code}
                  onChange={(event) => update('code', event.target.value)}
                />
              </div>
            </div>

            <div className="activation-field">
              <label htmlFor="activation-email" className="activation-field__label">
                <Mail className="size-5 text-[#FFC540]" />
                Correo electrónico
              </label>
              <div className="activation-field__control">
                <input
                  id="activation-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={values.email}
                  onChange={(event) => update('email', event.target.value)}
                />
              </div>
            </div>

            <div className="activation-field">
              <label htmlFor="activation-password" className="activation-field__label">
                <Lock className="size-5 text-[#FFC540]" />
                Crea tu contraseña
              </label>
              <div className="activation-field__control">
                <input
                  id="activation-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="new-password"
                  value={values.password}
                  onChange={(event) => update('password', event.target.value)}
                />
                <button
                  type="button"
                  className="activation-field__toggle"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  {showPassword ? <EyeOff className="size-6" /> : <Eye className="size-6" />}
                </button>
              </div>
            </div>

            <label className="activation-terms">
              <input
                type="checkbox"
                required
                checked={values.accepted}
                onChange={(event) => update('accepted', event.target.checked)}
              />
              <span>
                Acepto los <span className="activation-terms__link">términos y condiciones</span> de
                uso de Familia Ayala.
              </span>
            </label>

            <Button type="submit" className="activation-submit">
              <Check className="size-7" strokeWidth={3} />
              Activar mi cuenta
            </Button>
          </form>

          <p className="activation-card__footer">
            ¿Ya tienes una cuenta?{' '}
            <Link to="/login" className="activation-card__link">
              Iniciar sesión
            </Link>
          </p>
        </section>
      </div>
    </main>
  )
}
