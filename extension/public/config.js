const form = document.querySelector('form')
const message = document.querySelector('#message')
const inputId = document.querySelector('#id')
const inputMode = document.querySelector('#mode')
const inputBestLimit = document.querySelector('#best_limit')
const inputRecentLimit = document.querySelector('#recent_limit')

const preview = document.querySelector('#user-preview')
const previewAvatar = document.querySelector('#preview-avatar')
const previewUsername = document.querySelector('#preview-username')
const previewCountry = document.querySelector('#preview-country')
const previewPp = document.querySelector('#preview-pp')
const previewRank = document.querySelector('#preview-rank')
const previewError = document.querySelector('#preview-error')
const previewModeIcon = document.querySelector('#preview-mode-icon')

const API_BASE = window.location.hostname === 'localhost'
  ? 'http://localhost:3000/'
  : 'https://pippitrack-twitch.reverie.moe/'

let lookupTimer = null
let lookupController = null

function flagEmoji(countryCode) {
  if (!countryCode) return ''
  return countryCode
    .toUpperCase()
    .replace(/./g, (char) => String.fromCodePoint(127397 + char.charCodeAt(0)))
}

function hidePreview() {
  preview.hidden = true
  previewError.hidden = true
}

async function lookupUser(id) {
  if (lookupController) lookupController.abort()
  lookupController = new AbortController()

  hidePreview()

  if (!id || id.length < 2) return

  try {
    const mode = inputMode.value || 'osu'
    const res = await fetch(`${API_BASE}v1/user?id=${encodeURIComponent(id)}&mode=${mode}`, {
      signal: lookupController.signal,
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const user = await res.json()
    if (user.message) throw new Error(user.message)

    previewAvatar.src = user.avatar_url || ''
    previewModeIcon.src = `/images/modes/mode-${mode}.png`
    previewModeIcon.alt = mode
    previewUsername.textContent = user.username || 'Unknown'
    previewCountry.textContent = user.country
      ? `${flagEmoji(user.country.code)} ${user.country.name}`
      : ''
    previewPp.textContent = user.statistics?.pp != null
      ? `${Math.round(user.statistics.pp).toLocaleString('en-US')}pp`
      : ''
    previewRank.textContent = user.statistics?.global_rank != null
      ? `#${user.statistics.global_rank.toLocaleString('en-US')}`
      : ''
    preview.hidden = false
  } catch (e) {
    if (e.name === 'AbortError') return
    previewError.textContent = 'User not found. Check the osu! id.'
    previewError.hidden = false
  }
}

inputId.addEventListener('input', () => {
  clearTimeout(lookupTimer)
  lookupTimer = setTimeout(() => lookupUser(inputId.value.trim()), 500)
})

if (inputId.value.trim()) {
  lookupUser(inputId.value.trim())
}

inputMode.addEventListener('change', () => {
  if (inputId.value.trim()) lookupUser(inputId.value.trim())
})

form.addEventListener('submit', (event) => {
  event.preventDefault()

  const data = new FormData(form)

  if (!data.get('id')) {
    return updateMessage('Please fill your osu! id.', true)
  }

  saveConfig({
    id: data.get('id'),
    mode: data.get('mode'),
    best_limit: data.get('best_limit'),
    recent_limit: data.get('recent_limit'),
  })

  updateMessage('Saved! You can now close this tab.')
})

window.Twitch.ext.configuration.onChanged(() => {
  if (window.Twitch.ext.configuration.broadcaster) {
    try {
      const config = JSON.parse(window.Twitch.ext.configuration.broadcaster.content)

      if (typeof config === 'object') {
        inputId.value = config.id
        inputMode.value = config.mode
        inputBestLimit.value = config.best_limit
        inputRecentLimit.value = config.recent_limit
        if (config.id) lookupUser(String(config.id))
      } else {
        console.log('Invalid config')
      }
    } catch (e) {
      console.log('Invalid config', e)
    }
  }
})

function saveConfig(data) {
  window.Twitch.ext.configuration.set('broadcaster', '1', JSON.stringify(data));
}

function updateMessage(value, isError = false) {
  message.innerHTML = value
  message.classList.toggle('error', isError)

  setTimeout(() => {
    message.innerHTML = ''
    message.classList.remove('error')
  }, 2000);
}