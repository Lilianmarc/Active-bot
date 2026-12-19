import { useState } from 'react'
import { newId } from './store.js'
import { plans } from './data.js'

function Page({ title, intro, children }) {
  return (
    <section className="page">
      <h1>{title}</h1>
      <p className="intro">{intro}</p>
      {children}
    </section>
  )
}

const roles = ['Sales Agent', 'Support Agent', 'AI Assistant']
const categories = ['Sales', 'Support', 'Follow-up']

export function Agents({ agents, setAgents, setAgentId, notify, openChat }) {
  const blank = { name: '', role: roles[0] }
  const [form, setForm] = useState(blank)
  const [editing, setEditing] = useState(null)

  function save(e) {
    e.preventDefault()
    const name = form.name.trim()
    if (!name) return notify('Please enter an agent name.')
    const fields = { name, role: form.role, initials: name.slice(0, 2).toUpperCase() }
    if (editing !== null) {
      setAgents(list => list.map(a => (a.id === editing ? { ...a, ...fields } : a)))
      notify('Changes saved.')
    } else {
      const id = newId()
      setAgents(list => [...list, { id, ...fields }])
      setAgentId(id)
      notify('Agent created.')
      openChat()
    }
    setForm(blank)
    setEditing(null)
  }

  function remove(agent) {
    if (agents.length <= 1) return notify('You must keep at least one agent.')
    if (!confirm(`Delete ${agent.name}?`)) return
    setAgents(list => list.filter(a => a.id !== agent.id))
    if (editing === agent.id) { setEditing(null); setForm(blank) }
  }

  return (
    <Page title={editing !== null ? 'Edit agent' : 'Create a new agent'} intro="Set up the agents who handle your customer conversations.">
      <form className="panel form" onSubmit={save}>
        <label>Agent name<input value={form.name} placeholder="e.g. Customer Care" onChange={e => setForm({ ...form, name: e.target.value })} /></label>
        <label>Agent role<select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>{roles.map(r => <option key={r}>{r}</option>)}</select></label>
        <div className="row">
          <button className="btn primary">{editing !== null ? 'Save changes' : 'Create agent'}</button>
          {editing !== null && <button type="button" className="btn" onClick={() => { setEditing(null); setForm(blank) }}>Cancel</button>}
        </div>
      </form>
      <h2>Your agents</h2>
      <ul className="list">
        {agents.map(a => (
          <li key={a.id}>
            <span className="avatar">{a.initials}</span>
            <span className="grow"><strong>{a.name}</strong><small>{a.role}</small></span>
            <button className="btn" onClick={() => { setEditing(a.id); setForm({ name: a.name, role: a.role }) }}>Edit</button>
            <button className="btn danger" onClick={() => remove(a)}>Delete</button>
          </li>
        ))}
      </ul>
    </Page>
  )
}

export function Templates({ templates, setTemplates, use, notify }) {
  const blank = { title: '', category: 'Sales', content: '' }
  const [filter, setFilter] = useState('All')
  const [form, setForm] = useState(blank)
  const shown = templates.filter(t => filter === 'All' || t.category === filter)

  function save(e) {
    e.preventDefault()
    if (!form.title.trim() || !form.content.trim()) return notify('Please enter a name and a message.')
    setTemplates(list => [...list, { id: newId(), category: form.category, title: form.title.trim(), content: form.content.trim() }])
    setForm(blank)
    setFilter('All')
    notify('Template saved.')
  }

  return (
    <Page title="Message templates" intro="Ready-made customer replies. Choose one to place it in the chat box.">
      <div className="segmented">
        {['All', ...categories].map(c => <button key={c} aria-pressed={filter === c} onClick={() => setFilter(c)}>{c}</button>)}
      </div>
      <div className="grid">
        {shown.map(t => (
          <article className="panel card" key={t.id}>
            <small>{t.category}</small>
            <h3>{t.title}</h3>
            <p>{t.content}</p>
            <div className="row">
              <button className="btn primary" onClick={() => use(t.content)}>Use template</button>
              <button className="btn danger" onClick={() => confirm(`Delete “${t.title}”?`) && setTemplates(list => list.filter(x => x.id !== t.id))}>Delete</button>
            </div>
          </article>
        ))}
      </div>
      {shown.length === 0 && <p className="empty">No templates in this category yet.</p>}
      <h2>Create your own template</h2>
      <form className="panel form" onSubmit={save}>
        <label>Template name<input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} /></label>
        <label>Category<select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>{categories.map(c => <option key={c}>{c}</option>)}</select></label>
        <label>Message<textarea rows="4" value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} /></label>
        <div className="row"><button className="btn primary">Save template</button></div>
      </form>
    </Page>
  )
}

export function Statistics({ agents, templates, bots, faqs, conversations }) {
  const messages = conversations.flatMap(c => c.messages)
  const replies = messages.filter(m => m.sender === 'agent')
  const stats = [
    ['Agents', agents.length], ['Message templates', templates.length],
    ['Active chatbots', bots.filter(b => b.status === 'Active').length], ['FAQs', faqs.length],
    ['Conversations', conversations.length], ['Total messages', messages.length],
    ['Customer messages', messages.length - replies.length], ['Agent replies', replies.length]
  ]
  const names = [...new Set(replies.map(m => m.agent))]
  const counts = names.map(n => [n, replies.filter(m => m.agent === n).length])
  const max = Math.max(1, ...counts.map(c => c[1]))
  return (
    <Page title="Statistics" intro="Activity in your workspace, counted from the data saved in this browser.">
      <dl className="stats">{stats.map(([label, value]) => <div className="panel" key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      <h2>Replies by agent</h2>
      <div className="panel">
        {counts.length === 0 && <p className="empty">No replies yet.</p>}
        {counts.map(([name, n]) => (
          <div className="bar" key={name}><span>{name}</span><i style={{ width: `${(n / max) * 60}%` }} /><b>{n}</b></div>
        ))}
      </div>
    </Page>
  )
}

export function Bots({ bots, setBots, notify }) {
  const [name, setName] = useState('')
  const [type, setType] = useState('Sales')
  function create(e) {
    e.preventDefault()
    if (!name.trim()) return notify('Please enter a chatbot name.')
    setBots(list => [...list, { id: newId(), name: name.trim(), type, status: 'Active' }])
    setName('')
    notify('Chatbot created.')
  }
  return (
    <Page title="AI chatbots" intro="Create and manage your customer chatbots.">
      <form className="panel row" onSubmit={create}>
        <input className="grow" value={name} placeholder="Chatbot name" aria-label="Chatbot name" onChange={e => setName(e.target.value)} />
        <select value={type} aria-label="Chatbot type" onChange={e => setType(e.target.value)}><option>Sales</option><option>Support</option></select>
        <button className="btn primary">Create chatbot</button>
      </form>
      <ul className="list">
        {bots.map(b => (
          <li key={b.id}>
            <span className="grow"><strong>{b.name}</strong><small>{b.type} chatbot</small></span>
            <span className={b.status === 'Active' ? 'status on' : 'status'}>{b.status}</span>
            <button className="btn" onClick={() => setBots(list => list.map(x => x.id === b.id ? { ...x, status: x.status === 'Active' ? 'Inactive' : 'Active' } : x))}>
              {b.status === 'Active' ? 'Deactivate' : 'Activate'}
            </button>
            <button className="btn danger" onClick={() => confirm(`Delete ${b.name}?`) && setBots(list => list.filter(x => x.id !== b.id))}>Delete</button>
          </li>
        ))}
      </ul>
    </Page>
  )
}

export function Faqs({ faqs, setFaqs, notify }) {
  const blank = { question: '', answer: '' }
  const [form, setForm] = useState(blank)
  const [editing, setEditing] = useState(null)
  const reset = () => { setForm(blank); setEditing(null) }

  function save(e) {
    e.preventDefault()
    const question = form.question.trim()
    const answer = form.answer.trim()
    if (!question || !answer) return notify('Please enter both a question and an answer.')
    setFaqs(list => editing !== null
      ? list.map(f => (f.id === editing ? { ...f, question, answer } : f))
      : [...list, { id: newId(), question, answer }])
    notify(editing !== null ? 'FAQ updated.' : 'FAQ added.')
    reset()
  }

  return (
    <Page title="Frequently asked questions" intro="When a customer asks one of these, the chat replies with your answer.">
      <form className="panel form" onSubmit={save}>
        <label>Question<input value={form.question} onChange={e => setForm({ ...form, question: e.target.value })} /></label>
        <label>Answer<textarea rows="4" value={form.answer} onChange={e => setForm({ ...form, answer: e.target.value })} /></label>
        <div className="row">
          <button className="btn primary">{editing !== null ? 'Update FAQ' : 'Add FAQ'}</button>
          {editing !== null && <button type="button" className="btn" onClick={reset}>Cancel</button>}
        </div>
      </form>
      <ul className="list">
        {faqs.map(f => (
          <li key={f.id}>
            <span className="grow"><strong>{f.question}</strong><small className="answer">{f.answer}</small></span>
            <button className="btn" onClick={() => { setEditing(f.id); setForm({ question: f.question, answer: f.answer }) }}>Edit</button>
            <button className="btn danger" onClick={() => { if (confirm('Delete this FAQ?')) { setFaqs(list => list.filter(x => x.id !== f.id)); if (editing === f.id) reset() } }}>Delete</button>
          </li>
        ))}
      </ul>
    </Page>
  )
}

export function Plans({ selected, setSelected }) {
  const [cycle, setCycle] = useState('Monthly')
  return (
    <Page title="Choose a plan" intro="Payments are not connected yet, so choosing a plan does not charge you.">
      <div className="segmented">{['Weekly', 'Monthly', 'Yearly'].map(c => <button key={c} aria-pressed={cycle === c} onClick={() => setCycle(c)}>{c}</button>)}</div>
      <div className="grid plans">
        {plans.map(p => (
          <article key={p.name} className={selected === p.name ? 'panel card chosen' : 'panel card'}>
            <h3>{p.name}{p.popular && <span className="status on">Most popular</span>}</h3>
            <p>{p.description}</p>
            <div className="price">${p.prices[cycle]}<small> per {{ Weekly: 'week', Monthly: 'month', Yearly: 'year' }[cycle]}</small></div>
            <button className="btn primary" onClick={() => setSelected(p.name)}>{selected === p.name ? 'Selected' : `Choose ${p.name}`}</button>
            <ul>{p.features.map(f => <li key={f}>{f}</li>)}</ul>
          </article>
        ))}
      </div>
      {selected && (
        <div className="panel row">
          <span className="grow">You selected the {selected} plan with {cycle.toLowerCase()} billing. Checkout will be available once payment processing is connected.</span>
          <button className="btn" onClick={() => setSelected('')}>Clear selection</button>
        </div>
      )}
    </Page>
  )
}
