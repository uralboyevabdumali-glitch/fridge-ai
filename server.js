import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import path from 'path'
import { fileURLToPath } from 'url'
import { GoogleGenAI } from '@google/genai'
import { chatPrompt, recipePrompt, scanPrompt, advicePrompt } from './backend/prompts.js'

const app = express()
const port = process.env.PORT || 3001
const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash'

app.use(cors())
app.use(express.json({ limit: '10mb' }))

const requireKey = (req, res, next) => {
  if (!process.env.GEMINI_API_KEY) {
    return res.status(503).json({ error: 'Gemini is not configured. Add GEMINI_API_KEY to the backend .env file.' })
  }
  next()
}

const getClient = () => new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })

async function generate(prompt, parts = []) {
  const ai = getClient()
  const contents = [{ role: 'user', parts: [{ text: prompt }, ...parts] }]
  const result = await ai.models.generateContent({ model, contents })
  return typeof result.text === 'function' ? await result.text() : result.text
}

function jsonText(text) {
  const cleaned = String(text || '').replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '')
  const start = cleaned.indexOf('{')
  const arrayStart = cleaned.indexOf('[')
  const useStart = start >= 0 && (arrayStart < 0 || start < arrayStart) ? start : arrayStart
  if (useStart < 0) throw new Error('Gemini returned an unexpected response.')
  try {
    return JSON.parse(cleaned.slice(useStart))
  } catch {
    throw new Error('Gemini returned invalid JSON.')
  }
}

app.post('/api/ai/chat', requireKey, async (req, res) => {
  try {
    if (!Array.isArray(req.body?.messages)) return res.status(400).json({ error: 'messages must be an array.' })
    const reply = await generate(chatPrompt({ ...req.body, messages: req.body.messages.slice(-20) }))
    res.json({ reply: reply?.trim() || '' })
  } catch (error) {
    res.status(502).json({ error: error.message || 'Gemini request failed.' })
  }
})

app.post('/api/ai/advice', requireKey, async (req, res) => {
  try {
    if (!req.body?.question) return res.status(400).json({ error: 'question is required.' })
    const reply = await generate(advicePrompt(req.body))
    res.json({ reply })
  } catch (error) {
    res.status(502).json({ error: error.message || 'Gemini request failed.' })
  }
})

app.post('/api/ai/recipes', requireKey, async (req, res) => {
  try {
    if (!Array.isArray(req.body?.products)) return res.status(400).json({ error: 'products must be an array.' })
    const text = await generate(recipePrompt(req.body))
    const data = jsonText(text)
    res.json({ recipes: Array.isArray(data) ? data : data.recipes || [] })
  } catch (error) {
    res.status(502).json({ error: error.message || 'Could not generate recipes.' })
  }
})

app.post('/api/ai/scan', requireKey, async (req, res) => {
  try {
    const { image, mimeType } = req.body || {}
    if (!image || !/^data:image\/(jpeg|png|webp);base64,/i.test(image)) {
      return res.status(400).json({ error: 'A JPEG, PNG, or WebP image is required.' })
    }
    const base64 = image.split(',')[1]
    if (base64.length > 10 * 1024 * 1024) return res.status(413).json({ error: 'Image is too large.' })
    const text = await generate(scanPrompt, [{ inlineData: { mimeType: mimeType || 'image/jpeg', data: base64 } }])
    const data = jsonText(text)
    res.json({ products: Array.isArray(data) ? data : data.products || [] })
  } catch (error) {
    res.status(502).json({ error: error.message || 'Could not analyze the image.' })
  }
})

const __dirname = path.dirname(fileURLToPath(import.meta.url))
app.use(express.static(path.join(__dirname, 'dist')))
app.use((req, res, next) => {
  if (req.method !== 'GET' || req.path.startsWith('/api/')) return next()
  res.sendFile(path.join(__dirname, 'dist', 'index.html'))
})

app.listen(port, () => console.log(`Fridge AI server listening on http://localhost:${port}`))
