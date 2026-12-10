'use client'

import { FormEvent, useEffect, useState, useTransition } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  KeyRound,
  Laptop,
  Lock,
  Shield,
  ShieldAlert,
  Smartphone,
  X,
} from 'lucide-react'
import {
  changePasswordAction,
  changePinAction,
  getSessionHistoryAction,
  type SessionHistoryItem,
} from './actions'

interface SecurityModalProps {
  isOpen: boolean
  onClose: () => void
  forcedChange?: boolean
  onPasswordChanged?: () => void
}

export function SecurityModal({
  isOpen,
  onClose,
  forcedChange = false,
  onPasswordChanged,
}: SecurityModalProps) {
  const [activeTab, setActiveTab] = useState<'password' | 'pin' | 'sessions'>('password')

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [passwordSuccess, setPasswordSuccess] = useState('')
  const [isPasswordPending, startPasswordTransition] = useTransition()

  const [pinCurrentPassword, setPinCurrentPassword] = useState('')
  const [newPin, setNewPin] = useState('')
  const [pinError, setPinError] = useState('')
  const [pinSuccess, setPinSuccess] = useState('')
  const [isPinPending, startPinTransition] = useTransition()

  const [sessions, setSessions] = useState<SessionHistoryItem[]>([])
  const [sessionsLoading, setSessionsLoading] = useState(false)
  const [sessionsError, setSessionsError] = useState('')

  useEffect(() => {
    if (forcedChange) {
      setActiveTab('password')
    }
  }, [forcedChange])

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !forcedChange) {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, forcedChange, onClose])

  useEffect(() => {
    if (isOpen && activeTab === 'sessions') {
      setSessionsLoading(true)
      setSessionsError('')
      getSessionHistoryAction()
        .then((res) => {
          if (res.ok && res.data) {
            setSessions(res.data)
          } else {
            setSessionsError(res.ok ? 'No fue posible cargar el historial.' : res.error)
          }
        })
        .catch(() => {
          setSessionsError('Error al consultar las sesiones.')
        })
        .finally(() => {
          setSessionsLoading(false)
        })
    }
  }, [isOpen, activeTab])

  if (!isOpen) return null

  const handlePasswordSubmit = (e: FormEvent) => {
    e.preventDefault()
    setPasswordError('')
    setPasswordSuccess('')

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError('Complete todos los campos de contraseña.')
      return
    }
    if (newPassword.length < 10) {
      setPasswordError('La nueva contraseña debe tener al menos 10 caracteres.')
      return
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('La confirmación de la contraseña no coincide.')
      return
    }
    if (newPassword === currentPassword) {
      setPasswordError('La nueva contraseña no puede ser igual a la actual.')
      return
    }

    startPasswordTransition(async () => {
      const res = await changePasswordAction({
        currentPassword,
        newPassword,
        confirmPassword,
      })

      if (res.ok) {
        setPasswordSuccess('Contraseña actualizada con éxito.')
        setCurrentPassword('')
        setNewPassword('')
        setConfirmPassword('')
        onPasswordChanged?.()
      } else {
        setPasswordError(res.error || 'Error al cambiar la contraseña.')
      }
    })
  }

  const handlePinSubmit = (e: FormEvent) => {
    e.preventDefault()
    setPinError('')
    setPinSuccess('')

    if (!pinCurrentPassword) {
      setPinError('Debe ingresar su contraseña actual.')
      return
    }
    if (!/^\d{6}$/.test(newPin)) {
      setPinError('El PIN debe contener exactamente 6 dígitos numéricos.')
      return
    }

    startPinTransition(async () => {
      const res = await changePinAction({
        currentPassword: pinCurrentPassword,
        pin: newPin,
      })

      if (res.ok) {
        setPinSuccess('PIN de seguridad de 6 dígitos actualizado correctamente.')
        setPinCurrentPassword('')
        setNewPin('')
      } else {
        setPinError(res.error || 'Error al actualizar el PIN.')
      }
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onClick={() => {
        if (!forcedChange) onClose()
      }}
    >
      <div
        className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/50 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-teal-50 text-teal-700">
              {forcedChange ? (
                <ShieldAlert size={20} className="text-amber-600" />
              ) : (
                <Shield size={20} />
              )}
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                {forcedChange ? 'Cambio Obligatorio de Contraseña' : 'Gestión de Seguridad'}
              </h3>
              <p className="text-xs text-slate-500">
                {forcedChange
                  ? 'Por políticas de seguridad institucional, debe actualizar su clave de acceso para continuar.'
                  : 'Administra tus credenciales institucionales y sesiones.'}
              </p>
            </div>
          </div>
          {!forcedChange && (
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              aria-label="Cerrar modal"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {!forcedChange && (
          <div className="flex border-b border-slate-100 px-6 pt-2">
            <button
              type="button"
              onClick={() => setActiveTab('password')}
              className={`flex items-center gap-2 border-b-2 px-3 py-2.5 text-xs font-semibold transition ${
                activeTab === 'password'
                  ? 'border-teal-600 text-teal-800'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <KeyRound size={15} /> Contraseña
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('pin')}
              className={`flex items-center gap-2 border-b-2 px-3 py-2.5 text-xs font-semibold transition ${
                activeTab === 'pin'
                  ? 'border-teal-600 text-teal-800'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Lock size={15} /> PIN de Seguridad
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('sessions')}
              className={`flex items-center gap-2 border-b-2 px-3 py-2.5 text-xs font-semibold transition ${
                activeTab === 'sessions'
                  ? 'border-teal-600 text-teal-800'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Clock size={15} /> Sesiones
            </button>
          </div>
        )}

        <div className="p-6">
          {activeTab === 'password' && (
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              {passwordError && (
                <div className="flex items-center gap-2 rounded-xl bg-red-50 p-3 text-xs text-red-700">
                  <AlertCircle size={16} className="shrink-0" />
                  <span>{passwordError}</span>
                </div>
              )}
              {passwordSuccess && (
                <div className="flex items-center gap-2 rounded-xl bg-teal-50 p-3 text-xs text-teal-700">
                  <CheckCircle2 size={16} className="shrink-0" />
                  <span>{passwordSuccess}</span>
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Contraseña actual
                </label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••••"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-1 focus:ring-teal-600"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Nueva contraseña (mínimo 10 caracteres)
                </label>
                <input
                  type="password"
                  required
                  minLength={10}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••••"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-1 focus:ring-teal-600"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Confirmar nueva contraseña
                </label>
                <input
                  type="password"
                  required
                  minLength={10}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••••"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-1 focus:ring-teal-600"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isPasswordPending}
                  className="w-full rounded-xl bg-teal-700 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 disabled:opacity-50"
                >
                  {isPasswordPending ? 'Guardando cambios...' : 'Actualizar contraseña'}
                </button>
              </div>
            </form>
          )}

          {activeTab === 'pin' && (
            <form onSubmit={handlePinSubmit} className="space-y-4">
              {pinError && (
                <div className="flex items-center gap-2 rounded-xl bg-red-50 p-3 text-xs text-red-700">
                  <AlertCircle size={16} className="shrink-0" />
                  <span>{pinError}</span>
                </div>
              )}
              {pinSuccess && (
                <div className="flex items-center gap-2 rounded-xl bg-teal-50 p-3 text-xs text-teal-700">
                  <CheckCircle2 size={16} className="shrink-0" />
                  <span>{pinSuccess}</span>
                </div>
              )}

              <p className="text-xs text-slate-500">
                El PIN de 6 dígitos numéricos se utiliza para firmas electrónicas simples y
                autorizaciones rápidas en el sistema.
              </p>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Contraseña actual (para confirmación de identidad)
                </label>
                <input
                  type="password"
                  required
                  value={pinCurrentPassword}
                  onChange={(e) => setPinCurrentPassword(e.target.value)}
                  placeholder="••••••••••"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-1 focus:ring-teal-600"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Nuevo PIN (exactamente 6 dígitos numéricos)
                </label>
                <input
                  type="password"
                  required
                  maxLength={6}
                  inputMode="numeric"
                  pattern="\d{6}"
                  value={newPin}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, '').slice(0, 6)
                    setNewPin(val)
                  }}
                  placeholder="••••••"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-center font-mono text-base tracking-widest text-slate-900 outline-none transition focus:border-teal-600 focus:ring-1 focus:ring-teal-600"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isPinPending}
                  className="w-full rounded-xl bg-teal-700 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 disabled:opacity-50"
                >
                  {isPinPending ? 'Actualizando PIN...' : 'Guardar PIN de seguridad'}
                </button>
              </div>
            </form>
          )}

          {activeTab === 'sessions' && (
            <div className="space-y-4">
              <p className="text-xs text-slate-500">
                Historial de accesos y actividad reciente asociados a tu cuenta institucional.
              </p>

              {sessionsLoading && (
                <div className="py-8 text-center text-xs text-slate-400">
                  Cargando registros de auditoría...
                </div>
              )}

              {sessionsError && (
                <div className="flex items-center gap-2 rounded-xl bg-red-50 p-3 text-xs text-red-700">
                  <AlertCircle size={16} className="shrink-0" />
                  <span>{sessionsError}</span>
                </div>
              )}

              {!sessionsLoading && !sessionsError && sessions.length === 0 && (
                <div className="py-8 text-center text-xs text-slate-400">
                  No hay registros de sesiones disponibles.
                </div>
              )}

              {!sessionsLoading && sessions.length > 0 && (
                <div className="max-h-60 overflow-y-auto rounded-xl border border-slate-100">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500">
                      <tr>
                        <th className="px-3 py-2 font-medium">Fecha / Hora</th>
                        <th className="px-3 py-2 font-medium">IP</th>
                        <th className="px-3 py-2 font-medium">Dispositivo / Acción</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      {sessions.map((s) => {
                        const isMobile = /mobile|android|iphone/i.test(s.dispositivo)
                        return (
                          <tr key={s.id} className="hover:bg-slate-50/50">
                            <td className="whitespace-nowrap px-3 py-2.5 font-mono text-[11px] text-slate-500">
                              {new Date(s.fecha).toLocaleString('es-CL', {
                                dateStyle: 'short',
                                timeStyle: 'short',
                              })}
                            </td>
                            <td className="px-3 py-2.5 font-mono text-[11px] text-slate-600">
                              {s.ip}
                            </td>
                            <td className="px-3 py-2.5">
                              <div className="flex items-center gap-1.5">
                                {isMobile ? (
                                  <Smartphone size={13} className="text-slate-400" />
                                ) : (
                                  <Laptop size={13} className="text-slate-400" />
                                )}
                                <span
                                  className="max-w-[150px] truncate font-medium"
                                  title={s.dispositivo}
                                >
                                  {s.accion}
                                </span>
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
