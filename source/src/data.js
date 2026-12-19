export const agents = [
  { id: 1, name: 'Leolie', role: 'Sales Agent', initials: 'LE' },
  { id: 2, name: 'Dianne', role: 'Support Agent', initials: 'DI' },
  { id: 3, name: 'Darrell', role: 'AI Assistant', initials: 'DA' },
  { id: 4, name: 'Ronald', role: 'Sales Agent', initials: 'RO' },
  { id: 5, name: 'Gladys', role: 'Support Agent', initials: 'GL' }
]

export const chatBots = [
  { id: 1, name: 'Sales Assistant', type: 'Sales', status: 'Active' },
  { id: 2, name: 'Customer Support', type: 'Support', status: 'Active' },
  { id: 3, name: 'Product Advisor', type: 'Sales', status: 'Inactive' }
]

export const faqs = [
  { id: 1, question: 'What products do you offer?', answer: 'We offer a range of products to meet your needs.' },
  { id: 2, question: 'How can I place an order?', answer: 'You can place an order by contacting our sales team.' },
  { id: 3, question: 'How long does delivery take?', answer: 'Delivery times depend on your location.' }
]

export const templates = [
  { id: 1, title: 'Welcome Message', category: 'Sales', content: 'Hello! Welcome, and thank you for contacting us. How can we help you today?' },
  { id: 2, title: 'Product Information', category: 'Sales', content: 'Thank you for your interest! I would be happy to tell you more about our products. Which product would you like to know about?' },
  { id: 3, title: 'Pricing Inquiry', category: 'Sales', content: 'Thanks for your interest! Our pricing depends on the product or service you need. Could you tell me a little more about what you are looking for?' },
  { id: 4, title: 'Customer Complaint', category: 'Support', content: 'We are sorry to hear about your experience. Please tell us a little more about the issue so we can help resolve it.' },
  { id: 5, title: 'Order Follow-up', category: 'Follow-up', content: 'Hello! We are following up on your recent inquiry. Do you still need assistance? We would be happy to help.' },
  { id: 6, title: 'Thank You', category: 'Support', content: 'Thank you for contacting us. We appreciate your interest and look forward to assisting you again.' }
]

const said = (id, sender, text) => ({ id, sender, text, agent: sender === 'agent' ? 'Darrell' : undefined })

export const conversations = () => [
  {
    id: 1,
    title: 'Educational software',
    messages: [
      said(1, 'customer', 'I am looking to sell an education software product in the UK.'),
      said(2, 'agent', 'Great! What size company are you looking to target? How many employees?'),
      said(3, 'customer', '500–1000 person company.'),
      said(4, 'agent', 'Tell me more about your product! Please highlight 3 main points your customer might gain from it.'),
      said(5, 'customer', 'The platform helps with learning, assessment and reporting. It is easy to use and works across different devices.')
    ]
  },
  { id: 2, title: 'Product enquiry', messages: [said(6, 'customer', 'I am interested in your available products.')] },
  { id: 3, title: 'Business information', messages: [said(7, 'customer', 'Can you provide more information about your business?')] }
]

export const plans = [
  { name: 'Starter', description: 'Essential tools for small businesses.', prices: { Weekly: '4.99', Monthly: '14.99', Yearly: '149' },
    features: ['2 AI agents', '500 messages per month', '1 AI chatbot', 'Basic message templates', 'FAQ management', 'Basic analytics', 'Email support'] },
  { name: 'Pro', popular: true, description: 'Advanced tools for growing businesses.', prices: { Weekly: '9.99', Monthly: '29.99', Yearly: '299' },
    features: ['10 AI agents', '5,000 messages per month', '5 AI chatbots', 'Unlimited templates', 'Advanced FAQ management', 'Advanced analytics', 'Priority support'] },
  { name: 'Business', description: 'More power for larger teams.', prices: { Weekly: '19.99', Monthly: '59.99', Yearly: '599' },
    features: ['Unlimited AI agents', '20,000 messages per month', 'Unlimited AI chatbots', 'Unlimited templates', 'Advanced FAQ management', 'Full analytics', 'Dedicated support'] }
]
