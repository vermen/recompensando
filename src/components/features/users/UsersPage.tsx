import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { fetchAppUsers, type AppUser } from '@/lib/appUserRepository'

type UsersState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; users: AppUser[] }

export function UsersPage() {
  const [state, setState] = useState<UsersState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    void fetchAppUsers(controller.signal)
      .then((users) => {
        if (!controller.signal.aborted) setState({ status: 'ready', users })
      })
      .catch(() => {
        if (!controller.signal.aborted) setState({ status: 'error' })
      })

    return () => controller.abort()
  }, [attempt])

  const retry = () => {
    setState({ status: 'loading' })
    setAttempt((current) => current + 1)
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10 lg:px-8">
      <header className="mb-8">
        <h1 className="text-3xl font-extrabold text-white sm:text-4xl">Usuarios</h1>
        <p className="mt-1 text-cream/70">
          Consulta las cuentas de acceso y sus perfiles de participante.
        </p>
      </header>

      {state.status === 'loading' && (
        <p role="status" className="text-cream/70">Cargando usuarios…</p>
      )}

      {state.status === 'error' && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-400/60 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          <p role="alert">No se pudo cargar el listado de usuarios.</p>
          <Button type="button" variant="outline" onClick={retry}>
            Reintentar
          </Button>
        </div>
      )}

      {state.status === 'ready' && (
        state.users.length === 0 ? (
          <p className="text-cream/70">No hay cuentas con rol asignado.</p>
        ) : (
          <UsersTable users={state.users} />
        )
      )}
    </main>
  )
}

function UsersTable({ users }: { users: AppUser[] }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-panel-raised">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">Listado de usuarios</caption>
        <thead className="border-b border-line text-gold">
          <tr>
            <th scope="col" className="px-3 py-3 sm:px-4">Correo de acceso</th>
            <th scope="col" className="px-3 py-3 sm:px-4">Rol</th>
            <th scope="col" className="px-3 py-3 sm:px-4">Participante</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {users.map((user) => (
            <tr key={user.id}>
              <td className="max-w-48 break-all px-3 py-3 font-semibold text-white sm:max-w-none sm:px-4">
                {user.email ?? 'Sin correo'}
              </td>
              <td className="px-3 py-3 sm:px-4">
                {user.role === 'admin' ? 'Administrador' : 'Miembro'}
              </td>
              <td className="px-3 py-3 sm:px-4">
                {user.participantName ?? 'Sin vincular'}
                {user.participantActive === false && (
                  <span className="mt-1 block text-xs font-semibold text-cream/65">
                    Dado de baja
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
