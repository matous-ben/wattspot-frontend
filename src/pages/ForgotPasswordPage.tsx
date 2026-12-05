import { useState, type FormEvent } from 'react'
import { AuthLayout } from '../components/layout/AuthLayout'
import { Alert } from '../components/ui/Alert'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { validateEmail } from '../lib/validation'

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [success, setSuccess] = useState(false)
  const error = submitted ? validateEmail(email) : null

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    setSuccess(false)
    if (validateEmail(email)) return
    setSuccess(true)
  }

  return (
    <AuthLayout
      title="Obnovení hesla"
      backTo="/login"
      description="Zadej svůj e-mail. Tato stránka je jen ukázka a žádný odkaz neposílá."
    >
      <form className="flex flex-1 flex-col gap-5" noValidate onSubmit={handleSubmit}>
        <Input
          label="E-mail"
          type="email"
          autoComplete="email"
          value={email}
          onChange={setEmail}
          error={error ?? undefined}
        />
        {success && (
          <Alert type="success">
            Ukázka dokončena. E-mail s odkazem se neodeslal.
          </Alert>
        )}
        <Button type="submit" className="mt-auto w-full">
          Poslat odkaz
        </Button>
      </form>
    </AuthLayout>
  )
}
