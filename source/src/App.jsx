import { useEffect, useState } from 'react'
import Icon from './Icon.jsx'
import Chat from './Chat.jsx'
import { Agents, Templates, Statistics, Bots, Faqs, Plans } from './Pages.jsx'
import { useStored, newId } from './store.js'
import * as seed from './data.js'

const navigation = [
  ['AI Sales Agent', 'chat'], ['Create New Agent', 'plus'], ['Templates', 'template'], ['Statistics', 'stats'],
  ['AI Chat Bots', 'bot'], ['FAQs', 'faq'], ['Explore Plans', 'plans']
]

function Brand() {
  return <div className="brand"><span>AB</span>Active Bot</div>
}

function SignIn({ onSignIn }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  return (
    <main className="signin">
      <form className="panel form" onSubmit={e => { e.preventDefault(); if (name.trim()) onSignIn({ name: name.trim(), email: email.trim() }) }}>
        <Brand />
        <h1>Sign in to your workspace</h1>
        <label>Your name<input required value={name} autoComplete="name" onChange={e => setName(e.target.value)} /></label>
        <label>Email address<input required type="email" value={email} autoComplete="email" onChange={e => setEmail(e.target.value)} /></label>
        <button className="btn primary">Sign in</button>
        <p className="note">Demo sign-in: your details stay in this browser and are not verified.</p>
      </form>
    </main>
  )
}

export default function App() {
  const [user, setUser] = useStored('activeBotUser', null)
  return user
    ? <Workspace user={user} logOut={() => setUser(null)} />
    : <SignIn onSignIn={setUser} />
}

function Workspace({ user, logOut }) {
  const [page, setPage] = useState('AI Sales Agent')
  const [drawer, setDrawer] = useState('')
  const [agents, setAgents] = useStored('activeBotAgents', seed.agents)
  const [bots, setBots] = useStored('activeBotChatBots', seed.chatBots)
  const [faqs, setFaqs] = useStored('activeBotFAQs', seed.faqs)
  const [templates, setTemplates] = useStored('activeBotTemplates', seed.templates)
  const [conversations, setConversations] = useStored('activeBotConversations', seed.conversations)
  const [activeId, setActiveId] = useStored('activeBotOpenChat', 1)
  const [agentId, setAgentId] = useStored('activeBotSelectedAgent', 3)
  const [plan, setPlan] = useStored('activeBotPlan', '')
  const [draft, setDraft] = useState('')
  const [search, setSearch] = useState('')
  const [toast, setToast] = useState(null)

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 3500)
    return () => clearTimeout(timer)
  }, [toast])

  const notify = text => setToast({ text })
  const go = name => { setPage(name); setDrawer('') }

  // Adds a message to a conversation, creating one if needed. Returns the conversation id.
  function addMessage(id, message, replyOnly) {
    const target = id ?? newId()
    setConversations(list => {
      const found = list.find(c => c.id === target)
      if (found) return list.map(c => (c.id === target ? { ...c, messages: [...c.messages, message] } : c))
      if (replyOnly) return list // the conversation was cleared while the reply was on its way
      const title = (message.text || message.file).slice(0, 40)
      return [{ id: target, title, messages: [message] }, ...list].slice(0, 50)
    })
    if (!replyOnly) setActiveId(target)
    return target
  }

  const newChat = () => { setActiveId(null); setDraft(''); go('AI Sales Agent') }
  function clearHistory() {
    if (!confirm('Delete all conversations?')) return
    setConversations([])
    setActiveId(null)
  }

  const shown = conversations.filter(c =>
    `${c.title} ${c.messages.map(m => m.text).join(' ')}`.toLowerCase().includes(search.toLowerCase()))

  const pages = {
    'AI Sales Agent': <Chat {...{ agents, agentId, setAgentId, addMessage, newChat, faqs, draft, setDraft, notify }}
      conversation={conversations.find(c => c.id === activeId)} />,
    'Create New Agent': <Agents {...{ agents, setAgents, setAgentId, notify }} openChat={() => go('AI Sales Agent')} />,
    Templates: <Templates {...{ templates, setTemplates, notify }} use={text => { setDraft(text); go('AI Sales Agent') }} />,
    Statistics: <Statistics {...{ agents, templates, bots, faqs, conversations }} />,
    'AI Chat Bots': <Bots {...{ bots, setBots, notify }} />,
    FAQs: <Faqs {...{ faqs, setFaqs, notify }} />,
    'Explore Plans': <Plans selected={plan} setSelected={setPlan} />
  }

  return (
    <div className="app">
      <div className="mobile-bar">
        <button className="tool" aria-label="Open menu" onClick={() => setDrawer('menu')}><Icon name="menu" /></button>
        <Brand />
        <button className="tool" aria-label="Open history" onClick={() => setDrawer('history')}><Icon name="clock" /></button>
      </div>
      {drawer && <button className="scrim" aria-label="Close panel" onClick={() => setDrawer('')} />}

      <aside className={drawer === 'menu' ? 'sidebar open' : 'sidebar'}>
        <Brand />
        <nav>
          {navigation.map(([name, icon]) => (
            <button key={name} aria-current={page === name ? 'page' : undefined} onClick={() => go(name)}>
              <Icon name={icon} />{name}
            </button>
          ))}
        </nav>
        <div className="account">
          <span><strong>{user.name}</strong><small>{user.email}</small></span>
          <button className="logout" onClick={() => confirm('Log out of Active Bot?') && logOut()}>
            <Icon name="logout" />Log out
          </button>
        </div>
      </aside>

      <main className="main">{pages[page]}</main>

      <aside className={drawer === 'history' ? 'history open' : 'history'}>
        <h2>History <small>{conversations.length}/50</small></h2>
        <input type="search" placeholder="Search history" aria-label="Search history" value={search} onChange={e => setSearch(e.target.value)} />
        <div className="history-list">
          {shown.map(c => (
            <button key={c.id} aria-current={c.id === activeId ? 'true' : undefined}
              onClick={() => { setActiveId(c.id); go('AI Sales Agent') }}>
              <strong>{c.title}</strong>
              <span>{c.messages.at(-1)?.text || c.messages.at(-1)?.file}</span>
            </button>
          ))}
          {shown.length === 0 && <p className="empty">{conversations.length ? 'No matches.' : 'No conversations yet. Send a message to start one.'}</p>}
        </div>
        <button className="btn" onClick={clearHistory} disabled={!conversations.length}>Clear history</button>
      </aside>

      {toast && <div className="toast" role="status">{toast.text}</div>}
    </div>
  )
}
