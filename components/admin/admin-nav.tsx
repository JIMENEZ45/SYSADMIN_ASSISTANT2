'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { Heart, LayoutDashboard, Loader2, LogOut, MessageSquare, Users } from 'lucide-react'
import { cn } from '@/lib/utils'
import { signOutAdmin } from '@/app/actions/admin'
import { Button } from '@/components/ui/button'

const links = [
  { href: '/admin', label: 'Resumen', icon: LayoutDashboard },
  { href: '/admin/familias', label: 'Familias', icon: Users },
  { href: '/admin/notificaciones', label: 'Notificaciones', icon: MessageSquare },
]

export function AdminNav() {
  const pathname = usePathname()
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  function handleSignOut() {
    startTransition(async () => {
      await signOutAdmin()
      router.push('/admin/login')
      router.refresh()
    })
  }

  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center justify-between gap-3">
          <Link href="/admin" className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-full bg-gold-soft text-terracotta">
              <Heart className="size-4" aria-hidden="true" />
            </span>
            <span className="font-serif text-lg text-foreground">
              Elías &amp; Kaddlyn
              <span className="ml-2 font-sans text-xs uppercase tracking-wide text-muted-foreground">
                Admin
              </span>
            </span>
          </Link>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleSignOut}
            disabled={pending}
            className="sm:hidden"
          >
            {pending ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <LogOut className="size-4" aria-hidden="true" />
            )}
            <span className="sr-only">Cerrar sesión</span>
          </Button>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto">
          <nav aria-label="Navegación del panel" className="flex items-center gap-1">
            {links.map(({ href, label, icon: Icon }) => {
              const active = pathname === href
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                    active
                      ? 'bg-accent text-accent-foreground'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                  {label}
                </Link>
              )
            })}
          </nav>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleSignOut}
            disabled={pending}
            className="ml-2 hidden shrink-0 sm:inline-flex"
          >
            {pending ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <LogOut className="size-4" aria-hidden="true" />
            )}
            Salir
          </Button>
        </div>
      </div>
    </header>
  )
}
