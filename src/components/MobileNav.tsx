import { MenuIcon, MessageCircleIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

export interface NavLink {
  href: string
  label: string
}

interface MobileNavProps {
  links: NavLink[]
  currentPath: string
  contactHref: string
}

function MobileNav({ links, currentPath, contactHref }: MobileNavProps) {
  return (
    <Sheet>
      <SheetTrigger
        render={<Button variant="ghost" size="icon-lg" className="size-11" />}
      >
        <MenuIcon aria-hidden="true" className="size-5" />
        <span className="sr-only">Menú</span>
      </SheetTrigger>
      <SheetContent side="right" className="w-[min(20rem,85vw)]">
        <SheetHeader>
          <SheetTitle>Menú</SheetTitle>
          <SheetDescription className="sr-only">
            Navegación principal de Paradise Chapadmalal
          </SheetDescription>
        </SheetHeader>
        <nav aria-label="Principal" className="flex flex-col gap-1 px-2">
          {links.map((link) => {
            const current = link.href === currentPath
            return (
              <Button
                key={link.href}
                variant="ghost"
                size="lg"
                className="h-11 justify-start px-3 text-base aria-[current=page]:bg-muted aria-[current=page]:font-semibold"
                render={
                  <a
                    href={link.href}
                    aria-current={current ? "page" : undefined}
                  />
                }
              >
                {link.label}
              </Button>
            )
          })}
        </nav>
        <div className="mt-auto p-4">
          <Button
            size="lg"
            className="h-11 w-full text-base"
            render={
              <a href={contactHref} target="_blank" rel="noopener noreferrer" />
            }
          >
            <MessageCircleIcon aria-hidden="true" />
            Consultar por WhatsApp
            <span className="sr-only"> (se abre en otra pestaña)</span>
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}

export { MobileNav }
