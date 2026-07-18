/**
 * buildThumbnails.js — turns a CHANNELS array into the flat ALL_THUMBNAILS
 * array, exactly mirroring the logic the old static thumbnails.js used.
 * Needed as a function now (not a static computed file) because CHANNELS
 * arrives asynchronously from Drive instead of at module-load time.
 */

const normalise = (img) => {
  if (typeof img === 'string') {
    return { src: img, fallbackSrc: [], ytUrl: null, description: null }
  }
  return {
    src:         img.src,
    fallbackSrc: [img.fallback, img.fallback2, img.fallbackSrc].filter(Boolean),
    ytUrl:       img.ytUrl       ?? null,
    description: img.description ?? null,
  }
}

export default function buildThumbnails(channels) {
  return channels.flatMap((ch) => {
    const total = ch.images.length
    return ch.images.map((img, i) => {
      const { src, fallbackSrc, ytUrl, description } = normalise(img)
      return {
        id:                `${ch.id}-${String(i + 1).padStart(2, '0')}`,
        src,
        fallbackSrc,
        category:          ch.name,
        categoryId:        ch.id,
        type:              ch.type,
        portfolioCategory: ch.portfolioCategory ?? null,
        ytChannel:         ch.ytChannel ?? null,
        ytUrl,
        description,
        numInCategory:     i + 1,
        totalInCategory:   total,
      }
    })
  })
}
