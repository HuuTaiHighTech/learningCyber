export const createPlaceholder = (text, tone) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="84" height="64"><rect width="84" height="64" fill="${tone}"/><text x="42" y="37" font-family="Arial" font-size="13" font-weight="700" text-anchor="middle" fill="#fff">${text}</text></svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

export const createAlias = (value) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

export const getApiErrorMessage = (error) => {
  const responseData = error.response?.data
  if (typeof responseData === 'string') return responseData

  return (
    (typeof responseData?.content === 'string' ? responseData.content : null) ??
    responseData?.message ??
    error.message ??
    'Đã xảy ra lỗi khi kết nối đến máy chủ.'
  )
}

