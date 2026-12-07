import * as React from "react"
import { MessageCircleIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Textarea } from "@/components/ui/textarea"
import { cabins, type CabinSlug } from "@/data/catalog"
import { buildInquiry, type InquiryResult } from "@/lib/inquiry"

interface InquiryFormProps {
  defaultCabin?: CabinSlug
}

type AgentSubmitEvent = SubmitEvent & {
  agentInvoked?: boolean
  respondWith?: (response: Promise<unknown>) => void
}

const text = (data: FormData, key: string) => {
  const value = data.get(key)
  return typeof value === "string" && value.trim() ? value.trim() : undefined
}

function InquiryForm({ defaultCabin }: InquiryFormProps) {
  const id = React.useId()
  const [result, setResult] = React.useState<InquiryResult | null>(null)
  const resultRef = React.useRef<HTMLHeadingElement>(null)

  function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const guests = text(data, "huespedes")
    const inquiry = buildInquiry({
      cabin: text(data, "cabana"),
      checkIn: text(data, "llegada"),
      checkOut: text(data, "salida"),
      guests: guests ? Number(guests) : undefined,
      name: text(data, "nombre"),
      message: text(data, "mensaje"),
    })
    setResult(inquiry)

    const native: AgentSubmitEvent = event.nativeEvent
    if (native.agentInvoked && native.respondWith) {
      native.respondWith(
        Promise.resolve({
          ...inquiry,
          next: inquiry.ok
            ? "Show the WhatsApp link to the person. They send the message; nothing was sent."
            : "Fix the errors and submit again.",
        })
      )
    } else if (inquiry.ok) {
      requestAnimationFrame(() => resultRef.current?.focus())
    }
  }

  const errorId = `${id}-errores`

  return (
    <div className="grid gap-6">
      <form
        onSubmit={handleSubmit}
        aria-describedby={result && !result.ok ? errorId : undefined}
        toolname="request_availability"
        tooldescription="Ask the hosts of Paradise Chapadmalal about availability for a cabin. Fills a WhatsApp message with the cabin, dates and number of guests. The person reviews it and sends it; nothing is booked or paid."
        className="grid gap-6"
      >
        <FieldGroup className="grid gap-5 sm:grid-cols-2">
          <Field className="sm:col-span-2">
            <FieldLabel htmlFor={`${id}-cabana`}>Cabaña</FieldLabel>
            <NativeSelect
              id={`${id}-cabana`}
              name="cabana"
              defaultValue={defaultCabin ?? ""}
              className="w-full"
              size="default"
              toolparamdescription="Cabin slug: casa-paradise (up to 6 guests), del-mar (up to 4) or rincon (up to 2). Empty if the person has no preference."
            >
              <NativeSelectOption value="">
                Cualquiera disponible
              </NativeSelectOption>
              {cabins.map((cabin) => (
                <NativeSelectOption key={cabin.slug} value={cabin.slug}>
                  {cabin.name} (hasta {cabin.maxGuests} personas)
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </Field>

          <Field>
            <FieldLabel htmlFor={`${id}-llegada`}>Llegada</FieldLabel>
            <Input
              id={`${id}-llegada`}
              name="llegada"
              type="date"
              required
              toolparamdescription="Check-in date, YYYY-MM-DD."
            />
          </Field>

          <Field>
            <FieldLabel htmlFor={`${id}-salida`}>Salida</FieldLabel>
            <Input
              id={`${id}-salida`}
              name="salida"
              type="date"
              required
              toolparamdescription="Check-out date, YYYY-MM-DD. Must be after the check-in date."
            />
          </Field>

          <Field>
            <FieldLabel htmlFor={`${id}-huespedes`}>Personas</FieldLabel>
            <Input
              id={`${id}-huespedes`}
              name="huespedes"
              type="number"
              inputMode="numeric"
              min={1}
              max={12}
              required
              toolparamdescription="Number of guests, including children."
            />
          </Field>

          <Field>
            <FieldLabel htmlFor={`${id}-nombre`}>
              Nombre{" "}
              <span className="font-normal text-muted-foreground">
                (opcional)
              </span>
            </FieldLabel>
            <Input
              id={`${id}-nombre`}
              name="nombre"
              type="text"
              autoComplete="name"
              toolparamdescription="Name of the person asking. Optional."
            />
          </Field>

          <Field className="sm:col-span-2">
            <FieldLabel htmlFor={`${id}-mensaje`}>
              Mensaje{" "}
              <span className="font-normal text-muted-foreground">
                (opcional)
              </span>
            </FieldLabel>
            <Textarea
              id={`${id}-mensaje`}
              name="mensaje"
              rows={3}
              aria-describedby={`${id}-mensaje-ayuda`}
              toolparamdescription="Extra question or comment for the hosts, in Spanish if possible. Optional."
            />
            <FieldDescription id={`${id}-mensaje-ayuda`}>
              Por ejemplo, si viajan con chicos o a qué hora llegan.
            </FieldDescription>
          </Field>
        </FieldGroup>

        {result && !result.ok && (
          <FieldError id={errorId}>
            <ul className="ml-4 list-disc">
              {result.errors.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          </FieldError>
        )}

        <div>
          <Button type="submit" size="lg" className="h-11 px-5 text-base">
            Preparar consulta
          </Button>
          <p className="mt-2 text-sm text-muted-foreground">
            No se envía nada todavía: vas a ver el mensaje antes de mandarlo por
            WhatsApp.
          </p>
        </div>
      </form>

      <div aria-live="polite">
        {result?.ok && (
          <section
            aria-labelledby={`${id}-resultado`}
            className="grid gap-4 rounded-xl border bg-muted/40 p-4 sm:p-5"
          >
            <h3
              id={`${id}-resultado`}
              ref={resultRef}
              tabIndex={-1}
              className="font-heading text-lg font-semibold outline-none"
            >
              Tu consulta está lista
            </h3>
            {result.warnings.map((warning) => (
              <p key={warning} className="text-sm font-medium">
                {warning}
              </p>
            ))}
            <pre className="font-sans text-sm whitespace-pre-wrap">
              {result.message}
            </pre>
            <div>
              <Button
                size="lg"
                className="h-11 px-5 text-base"
                data-agent-confirm="Abre WhatsApp para enviar la consulta a los dueños"
                render={
                  <a
                    href={result.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  />
                }
              >
                <MessageCircleIcon aria-hidden="true" />
                Enviar por WhatsApp
                <span className="sr-only"> (se abre en otra pestaña)</span>
              </Button>
            </div>
          </section>
        )}
      </div>
    </div>
  )
}

export { InquiryForm }
