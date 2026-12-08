export function formatInt(value: number): string {
  return Math.round(value).toLocaleString('pt-BR')
}

export function formatDecimal(value: number, digits: number): string {
  return value.toLocaleString('pt-BR', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })
}

export function formatQty(value: number): string {
  if (Number.isInteger(value)) return formatInt(value)
  return value.toLocaleString('pt-BR', { maximumFractionDigits: 2 })
}

export function parseBoundedNumber(
  raw: string,
  label: string,
  min: number,
  max: number,
  options?: { integer?: boolean; required?: boolean },
): number | null {
  const trimmed = raw.trim().replace(',', '.')
  if (!trimmed) {
    if (options?.required) throw new Error(`${label} é obrigatório.`)
    return null
  }
  const value = Number(trimmed)
  if (!Number.isFinite(value) || value < min || value > max) {
    throw new Error(`${label} precisa ficar entre ${formatQty(min)} e ${formatQty(max)}.`)
  }
  if (options?.integer) return Math.round(value)
  return Math.round(value * 100) / 100
}

export function errorText(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback
}

export function authErrorMessage(error: unknown): string {
  const code = typeof error === 'object' && error && 'code' in error ? String(error.code) : ''
  const message = error instanceof Error ? error.message : 'Não foi possível entrar.'
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return 'E-mail ou senha incorretos.'
  }
  if (code === 'auth/email-already-in-use') return 'Esse e-mail já tem uma conta.'
  if (code === 'auth/invalid-email') return 'Esse e-mail não é válido.'
  if (code === 'auth/weak-password') return 'A senha precisa ter pelo menos 6 caracteres.'
  if (code === 'auth/too-many-requests') return 'Muitas tentativas. Espere um pouco e tente de novo.'
  if (code === 'auth/network-request-failed') return 'Sem conexão com o Firebase.'
  return message
}
