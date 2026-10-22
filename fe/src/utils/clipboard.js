export function getPastedImageFile(event) {
  const imageItem = Array.from(event.clipboardData?.items ?? [])
    .find((item) => item.kind === 'file' && item.type.startsWith('image/'))
  const file = imageItem?.getAsFile()

  if (file) event.preventDefault()
  return file
}
