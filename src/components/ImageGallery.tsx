import { useState } from 'react'
import type { GalleryImage } from '../api/tvmaze'

const TYPE_LABEL: Record<GalleryImage['type'], string> = { poster: 'Постер', background: 'Кадр' }

const NAV_BUTTON =
  'rounded-lg bg-slate-200 px-4 py-2 font-medium text-slate-900 transition hover:bg-slate-300 focus-visible:outline-2 focus-visible:outline-amber-400 dark:bg-slate-700 dark:text-slate-100 dark:hover:bg-slate-600'

/** One image at a time. Images that fail to load are skipped. Renders nothing when none are left. */
export function ImageGallery({ images: allImages, showName }: { images: GalleryImage[]; showName: string }) {
  const [current, setIndex] = useState(0)
  const [failed, setFailed] = useState<ReadonlySet<string>>(new Set())
  const images = allImages.filter((item) => !failed.has(item.url))
  if (images.length === 0) return null

  const index = Math.min(current, images.length - 1)
  const image = images[index]
  const step = (delta: number) => setIndex((i) => (i + delta + images.length) % images.length)

  return (
    <section aria-label="Зображення" className="flex flex-col gap-3">
      <img
        key={image.url}
        src={image.url}
        onError={() => setFailed((prev) => new Set(prev).add(image.url))}
        alt={`${showName}: ${TYPE_LABEL[image.type].toLowerCase()} ${index + 1}`}
        className="h-72 w-full rounded-lg bg-slate-100 object-contain sm:h-96 dark:bg-slate-900"
      />
      {images.length > 1 && (
        <div className="flex items-center justify-between gap-3">
          <button type="button" onClick={() => step(-1)} className={NAV_BUTTON}>
            ← Назад
          </button>
          <span className="text-sm text-slate-600 dark:text-slate-400">
            {index + 1} / {images.length}
          </span>
          <button type="button" onClick={() => step(1)} className={NAV_BUTTON}>
            Вперед →
          </button>
        </div>
      )}
    </section>
  )
}
