import * as React from "react"
import { createDialogController, DialogTrigger } from "@ui-sdk/react/dialog"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import { cn } from "cn"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog"

export interface GalleryImage {
  alt: string
  width: number
  height: number
  thumb: { src: string; srcSet: string }
  full: { src: string; srcSet: string }
}

interface GalleryProps {
  cabinName: string
  images: GalleryImage[]
}

function Gallery({ cabinName, images }: GalleryProps) {
  const [controller] = React.useState(() => createDialogController<number>())
  const [index, setIndex] = React.useState(0)
  const total = images.length
  const current = images[index]

  const go = (delta: number) => setIndex((i) => (i + delta + total) % total)

  return (
    <>
      <ul
        role="list"
        className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-4"
        aria-label={`Fotos de ${cabinName}`}
      >
        {images.map((image, i) => (
          <li
            key={image.thumb.src}
            className={cn(
              "aspect-4/3",
              i === 0 && "col-span-2 md:row-span-2 md:aspect-auto"
            )}
          >
            <DialogTrigger
              controller={controller}
              payload={i}
              onClick={() => setIndex(i)}
              aria-label={`Ampliar foto ${i + 1} de ${total}: ${image.alt}`}
              className="group relative block size-full cursor-zoom-in overflow-hidden rounded-xl bg-muted outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <img
                src={image.thumb.src}
                srcSet={image.thumb.srcSet}
                sizes={
                  i === 0
                    ? "(min-width: 1152px) 560px, (min-width: 768px) 50vw, 100vw"
                    : "(min-width: 1152px) 280px, (min-width: 768px) 25vw, 50vw"
                }
                width={image.width}
                height={image.height}
                alt={image.alt}
                loading={i === 0 ? "eager" : "lazy"}
                fetchPriority={i === 0 ? "high" : undefined}
                decoding="async"
                className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              />
            </DialogTrigger>
          </li>
        ))}
      </ul>

      <Dialog controller={controller}>
        <DialogContent
          className="max-h-[calc(100svh-2rem)] gap-3 p-3 sm:max-w-5xl sm:p-4"
          onKeyDown={(event: React.KeyboardEvent) => {
            if (event.key === "ArrowRight") go(1)
            if (event.key === "ArrowLeft") go(-1)
          }}
        >
          <div className="pr-10">
            <DialogTitle>
              {cabinName}: foto {index + 1} de {total}
            </DialogTitle>
            <DialogDescription className="mt-1">
              {current.alt}
            </DialogDescription>
          </div>
          <img
            key={current.full.src}
            src={current.full.src}
            srcSet={current.full.srcSet}
            sizes="(min-width: 1024px) 992px, 100vw"
            width={current.width}
            height={current.height}
            alt=""
            className="mx-auto max-h-[calc(100svh-12rem)] w-auto rounded-lg object-contain"
          />
          <div className="flex items-center justify-between gap-2">
            <Button
              variant="outline"
              size="lg"
              className="h-10"
              onClick={() => go(-1)}
            >
              <ChevronLeftIcon aria-hidden="true" />
              Anterior
            </Button>
            <p className="text-sm text-muted-foreground" aria-live="polite">
              {index + 1} / {total}
            </p>
            <Button
              variant="outline"
              size="lg"
              className="h-10"
              onClick={() => go(1)}
            >
              Siguiente
              <ChevronRightIcon aria-hidden="true" />
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

export { Gallery }
