// Reply rules shared by the app and server.js, so both answer the same way.
const STOP = new Set('a an the do does you your i we is are can how what to of for it my me on in and or please with'.split(' '))
const words = text => (text.toLowerCase().match(/[a-z0-9]+/g) || []).filter(w => !STOP.has(w))

function matchFaq(message, faqs) {
  const said = new Set(words(message))
  let best = null
  let bestScore = 0
  for (const faq of faqs) {
    if (!faq || typeof faq.question !== 'string') continue
    const asked = [...new Set(words(faq.question))]
    const hits = asked.filter(w => said.has(w)).length
    const score = asked.length ? hits / asked.length : 0
    if (hits >= Math.min(2, asked.length) && score >= 0.6 && score > bestScore) {
      best = faq
      bestScore = score
    }
  }
  return best
}

export function generateReply(message, faqs = []) {
  const faq = matchFaq(message, Array.isArray(faqs) ? faqs : [])
  if (faq) return faq.answer
  const has = pattern => pattern.test(message.toLowerCase())
  if (has(/\b(price|prices|pricing|cost|costs|how much)\b/))
    return 'Thank you for your interest. Pricing depends on the product or service you need. Which one would you like to know about?'
  if (has(/\b(delivery|deliver|shipping|ship)\b/))
    return 'We offer delivery services. Please share your location so that we can confirm the available options.'
  if (has(/\b(refund|refunds|return|returns)\b/))
    return 'I am sorry you are having an issue. Please share your order details so that our support team can assist you.'
  if (has(/\b(product|products|available)\b/))
    return 'Thank you for asking. Which product are you interested in?'
  if (has(/\b(hello|hi|hey|good (morning|afternoon|evening))\b/))
    return 'Hello, and welcome. How can I help you today?'
  return 'Thank you for contacting us. Could you tell me a little more about your request?'
}
