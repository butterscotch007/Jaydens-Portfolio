import sizes from "@/data/photos.json"

const urls = import.meta.glob<string>("../photos/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
})

type Props = { id: string; alt: string; eager?: boolean; className?: string }

export function photoSize(id: string) {
  const size = (sizes as unknown as Record<string, [number, number]>)[id]
  if (!size) throw new Error(`Photo "${id}" is missing from src/data/photos.json`)
  return size
}

export function Picture({ id, alt, eager, className }: Props) {
  const [width, height] = photoSize(id)
  return (
    <img
      src={urls[`../photos/${id}.webp`]}
      alt={alt}
      width={width}
      height={height}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={className}
    />
  )
}
