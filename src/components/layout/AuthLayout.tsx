import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

type AuthLayoutProps = {
  title: string
  backTo?: string
  description?: string
  children: ReactNode
  footer?: ReactNode
}

export function AuthLayout({
  title,
  backTo = '/',
  description,
  children,
  footer,
}: AuthLayoutProps) {
  return (
    <main className="min-h-dvh bg-app px-5 py-5 text-fg md:flex md:items-center md:justify-center md:px-8 md:py-10">
      <section className="mx-auto flex min-h-[calc(100dvh-2.5rem)] w-full max-w-md flex-col md:min-h-0 md:rounded-2xl md:border md:border-line md:bg-surface md:px-8 md:py-7">
        <Link
          to={backTo}
          aria-label="Zpět na úvodní stránku"
          className="mb-5 inline-flex size-11 items-center justify-center self-start rounded-xl text-accent transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <ArrowLeft aria-hidden="true" size={24} strokeWidth={2} />
        </Link>
        <h1 className="mb-8 text-center text-2xl font-semibold">{title}</h1>
        {description && (
          <p className="mb-6 text-center text-sm text-fg-muted">
            {description}
          </p>
        )}
        <div className="flex flex-1 flex-col">{children}</div>
        {footer && <div className="mt-6 text-center">{footer}</div>}
      </section>
    </main>
  )
}
