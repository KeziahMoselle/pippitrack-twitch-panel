export function rainbowIf727(formattedValue) {
  if (formattedValue == null) return ''
  const digits = String(formattedValue).replace(/[^0-9]/g, '')
  return digits.includes('727') ? 'rainbow-text' : ''
}
