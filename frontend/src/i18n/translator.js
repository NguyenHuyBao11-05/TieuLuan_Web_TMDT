import { translateTexts } from '../api/translationApi'

const CHUNK_SIZE = 20
const MAX_LENGTH = 450
const STORAGE_KEY = 'translations'

const requestedTexts = new Set()
let waitingTexts = []
let timer = null

export function loadTranslations() {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY)) || {}
  } catch {
    return {}
  }
}

export function saveTranslations(translations) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(translations))
  } catch {
    return
  }
}

export function resetRequestedTexts() {
  requestedTexts.clear()
}

export function requestTranslation(text, onTranslated) {
  if (requestedTexts.has(text) || text.length > MAX_LENGTH) {
    return
  }
  requestedTexts.add(text)
  waitingTexts.push(text)
  if (!timer) {
    timer = setTimeout(() => sendWaitingTexts(onTranslated), 30)
  }
}

async function sendWaitingTexts(onTranslated) {
  const texts = waitingTexts
  waitingTexts = []
  timer = null
  for (let i = 0; i < texts.length; i += CHUNK_SIZE) {
    try {
      onTranslated(await translateTexts(texts.slice(i, i + CHUNK_SIZE)))
    } catch {
      return
    }
  }
}
