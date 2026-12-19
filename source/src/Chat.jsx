import { useEffect, useRef, useState } from 'react'
import Icon from './Icon.jsx'
import { newId } from './store.js'
import { generateReply } from './reply.mjs'

const API = location.protocol.startsWith('http') ? '/api/chat' : 'http://localhost:5000/api/chat'
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition

async function getReply(message, faqs) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 2000)
  try {
    const response = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, faqs }),
      signal: controller.signal
    })
    const data = await response.json()
    if (!response.ok || !data.reply) throw new Error(data.error)
    return data.reply
  } catch {
    return generateReply(message, faqs) // no server running: answer in the browser
  } finally {
    clearTimeout(timer)
  }
}

export default function Chat({ agents, agentId, setAgentId, conversation, addMessage, newChat, faqs, draft, setDraft, notify }) {
  const [filter, setFilter] = useState('')
  const [file, setFile] = useState('')
  const [listening, setListening] = useState(false)
  const scroller = useRef(null)
  const fileInput = useRef(null)
  const recognition = useRef(null)
  const agent = agents.find(a => a.id === agentId) || agents[0]
  const messages = conversation?.messages || []
  const shown = agents.filter(a => `${a.name} ${a.role}`.toLowerCase().includes(filter.toLowerCase()))

  useEffect(() => {
    const box = scroller.current
    box.scrollTop = box.scrollHeight
  }, [messages.length, conversation?.id])

  useEffect(() => () => recognition.current?.abort(), [])

  async function send(event) {
    event.preventDefault()
    const text = draft.trim()
    if (!text && !file) return
    recognition.current?.stop()
    const id = addMessage(conversation?.id, { id: newId(), sender: 'customer', text, file })
    setDraft('')
    setFile('')
    const reply = text ? await getReply(text, faqs) : 'Thank you. I have noted the file name. How can I help with it?'
    addMessage(id, { id: newId(), sender: 'agent', text: reply, agent: agent.name }, true)
  }

  function dictate() {
    if (listening) return recognition.current.stop()
    if (!Recognition) return notify('Voice typing is not supported in this browser. Please try Chrome or Edge.')
    const session = new Recognition()
    session.lang = 'en-GB'
    session.onresult = e => setDraft(current => `${current} ${e.results[0][0].transcript}`.trim())
    session.onerror = () => notify('The microphone could not be used. Check your browser permission.')
    session.onend = () => setListening(false)
    recognition.current = session
    session.start()
    setListening(true)
  }

  return (
    <div className="chat">
      <header className="chat-top">
        <h1>Conversations</h1>
        <input className="search" type="search" placeholder="Search agents" aria-label="Search agents"
          value={filter} onChange={e => setFilter(e.target.value)} />
        <button className="btn" onClick={newChat}><Icon name="plus" />New chat</button>
      </header>

      <div className="agent-strip">
        {shown.map(a => (
          <button key={a.id} className="agent" aria-pressed={a.id === agent.id} onClick={() => setAgentId(a.id)}>
            <span className="avatar">{a.initials}</span>
            <span><strong>{a.name}</strong><small>{a.role}</small></span>
          </button>
        ))}
        {shown.length === 0 && <p className="empty">No agent matches that search.</p>}
      </div>

      <div className="messages" ref={scroller} aria-live="polite">
        {messages.length === 0 && <p className="empty">Type a customer message below and {agent.name} will reply.</p>}
        {messages.map(m => (
          <div key={m.id} className={`message ${m.sender}`}>
            <span className="who">{m.sender === 'agent' ? m.agent || agent.name : 'Customer'}</span>
            <div className="bubble">
              {m.text}
              {m.file && <span className="chip"><Icon name="clip" />{m.file}</span>}
            </div>
          </div>
        ))}
      </div>

      <form className="composer" onSubmit={send}>
        {file && (
          <span className="chip">{file}
            <button type="button" onClick={() => setFile('')} aria-label="Remove file"><Icon name="close" /></button>
          </span>
        )}
        <input ref={fileInput} type="file" hidden onChange={e => { setFile(e.target.files[0]?.name || ''); e.target.value = '' }} />
        <button type="button" className="tool" aria-label="Attach file" onClick={() => fileInput.current.click()}><Icon name="clip" /></button>
        <button type="button" className={listening ? 'tool live' : 'tool'} aria-label="Voice typing" aria-pressed={listening} onClick={dictate}><Icon name="mic" /></button>
        <input className="text" placeholder="Write a message" aria-label="Message" value={draft} onChange={e => setDraft(e.target.value)} />
        <button className="btn primary send" aria-label="Send message"><Icon name="send" /></button>
      </form>
    </div>
  )
}
