// Active Bot server. No installation needed: run `node server.js`, then open http://localhost:5000
const http = require('http')
const fs = require('fs')
const path = require('path')
const { pathToFileURL } = require('url')

const PORT = process.env.PORT || 5000
const LIMIT = 100000

function send(res, status, body, type = 'application/json') {
  res.writeHead(status, {
    'Content-Type': `${type}; charset=utf-8`,
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
  })
  res.end(type === 'application/json' ? JSON.stringify(body) : body)
}

async function start() {
  const { generateReply } = await import(pathToFileURL(path.join(__dirname, 'source', 'src', 'reply.mjs')))

  const server = http.createServer((req, res) => {
    const url = req.url.split('?')[0]
    if (req.method === 'OPTIONS') return send(res, 204, '', 'text/plain')
    if (req.method === 'GET' && url === '/api/health')
      return send(res, 200, { status: 'success', message: 'Active Bot backend is running!' })
    if (req.method === 'GET' && (url === '/' || url === '/ActiveBot.html'))
      return send(res, 200, fs.readFileSync(path.join(__dirname, 'ActiveBot.html')), 'text/html')

    if (req.method === 'POST' && url === '/api/chat') {
      let raw = ''
      req.on('data', chunk => {
        raw += chunk
        if (raw.length > LIMIT) req.destroy()
      })
      req.on('end', () => {
        try {
          const { message, faqs } = JSON.parse(raw)
          if (typeof message !== 'string' || !message.trim())
            return send(res, 400, { error: 'Please enter a message.' })
          send(res, 200, { reply: generateReply(message, faqs) })
        } catch {
          send(res, 400, { error: 'The request was not valid JSON.' })
        }
      })
      return
    }
    send(res, 404, { error: 'Not found.' })
  })

  server.listen(PORT, () => console.log(`Active Bot is running at http://localhost:${PORT}`))
}

start()
