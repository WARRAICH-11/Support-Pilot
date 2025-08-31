import { LitElement, html, css } from 'lit'

class SupportPilotWidget extends LitElement {
  static properties = {
    shopId: { type: String },
    theme: { type: String },
    isOpen: { type: Boolean },
    isLoading: { type: Boolean },
    messages: { type: Array },
    currentMessage: { type: String }
  }

  static styles = css`
    :host {
      display: block;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      --primary-color: #0ea5e9;
      --secondary-color: #f8fafc;
      --text-color: #1e293b;
      --border-color: #e2e8f0;
    }

    .widget-container {
      position: fixed;
      bottom: 20px;
      right: 20px;
      z-index: 9999;
      font-family: inherit;
    }

    .chat-button {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: var(--primary-color);
      border: none;
      color: white;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      transition: all 0.3s ease;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;
    }

    .chat-button:hover {
      transform: scale(1.1);
      box-shadow: 0 6px 20px rgba(0, 0, 0, 0.2);
    }

    .chat-window {
      position: absolute;
      bottom: 80px;
      right: 0;
      width: 350px;
      height: 500px;
      background: white;
      border-radius: 12px;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      animation: slideIn 0.3s ease;
    }

    @keyframes slideIn {
      from {
        opacity: 0;
        transform: translateY(20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .chat-header {
      background: var(--primary-color);
      color: white;
      padding: 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .chat-header h3 {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
    }

    .close-button {
      background: none;
      border: none;
      color: white;
      cursor: pointer;
      font-size: 20px;
      padding: 0;
      width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .chat-messages {
      flex: 1;
      padding: 16px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .message {
      max-width: 80%;
      padding: 12px 16px;
      border-radius: 18px;
      word-wrap: break-word;
      line-height: 1.4;
    }

    .message.user {
      background: var(--primary-color);
      color: white;
      align-self: flex-end;
      border-bottom-right-radius: 4px;
    }

    .message.bot {
      background: var(--secondary-color);
      color: var(--text-color);
      align-self: flex-start;
      border-bottom-left-radius: 4px;
    }

    .message.loading {
      background: var(--secondary-color);
      color: var(--text-color);
      align-self: flex-start;
      border-bottom-left-radius: 4px;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .loading-dots {
      display: flex;
      gap: 4px;
    }

    .loading-dots span {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--text-color);
      animation: bounce 1.4s infinite ease-in-out;
    }

    .loading-dots span:nth-child(1) { animation-delay: -0.32s; }
    .loading-dots span:nth-child(2) { animation-delay: -0.16s; }

    @keyframes bounce {
      0%, 80%, 100% {
        transform: scale(0.8);
        opacity: 0.5;
      }
      40% {
        transform: scale(1);
        opacity: 1;
      }
    }

    .chat-input {
      padding: 16px;
      border-top: 1px solid var(--border-color);
      display: flex;
      gap: 8px;
    }

    .chat-input input {
      flex: 1;
      padding: 12px 16px;
      border: 1px solid var(--border-color);
      border-radius: 24px;
      outline: none;
      font-size: 14px;
    }

    .chat-input input:focus {
      border-color: var(--primary-color);
    }

    .send-button {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: var(--primary-color);
      border: none;
      color: white;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s ease;
    }

    .send-button:hover {
      transform: scale(1.05);
    }

    .send-button:disabled {
      opacity: 0.5;
      cursor: not-allowed;
      transform: none;
    }

    .welcome-message {
      text-align: center;
      color: #64748b;
      font-size: 14px;
      margin: 20px 0;
    }
  `

  constructor() {
    super()
    this.isOpen = false
    this.isLoading = false
    this.messages = []
    this.currentMessage = ''
    this.shopId = ''
    this.theme = 'default'
  }

  connectedCallback() {
    super.connectedCallback()
    this.addWelcomeMessage()
  }

  addWelcomeMessage() {
    this.messages = [{
      id: Date.now(),
      type: 'bot',
      content: 'Hi! I\'m your AI support assistant. How can I help you today?'
    }]
  }

  toggleChat() {
    this.isOpen = !this.isOpen
  }

  async sendMessage() {
    if (!this.currentMessage.trim() || this.isLoading) return

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: this.currentMessage
    }

    this.messages = [...this.messages, userMessage]
    this.currentMessage = ''
    this.isLoading = true

    // Add loading message
    const loadingMessage = {
      id: Date.now() + 1,
      type: 'loading',
      content: 'Thinking...'
    }
    this.messages = [...this.messages, loadingMessage]

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: userMessage.content,
          shopId: this.shopId
        })
      })

      const data = await response.json()

      // Remove loading message and add bot response
      this.messages = this.messages.filter(msg => msg.type !== 'loading')
      
      const botMessage = {
        id: Date.now() + 2,
        type: 'bot',
        content: data.response || 'Sorry, I couldn\'t process your request.'
      }

      this.messages = [...this.messages, botMessage]

    } catch (error) {
      console.error('Error sending message:', error)
      
      // Remove loading message and add error message
      this.messages = this.messages.filter(msg => msg.type !== 'loading')
      
      const errorMessage = {
        id: Date.now() + 2,
        type: 'bot',
        content: 'Sorry, I\'m having trouble connecting right now. Please try again later.'
      }

      this.messages = [...this.messages, errorMessage]
    }

    this.isLoading = false
  }

  handleInputChange(e) {
    this.currentMessage = e.target.value
  }

  handleKeyPress(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      this.sendMessage()
    }
  }

  render() {
    return html`
      <div class="widget-container">
        ${this.isOpen ? html`
          <div class="chat-window">
            <div class="chat-header">
              <h3>Support Assistant</h3>
              <button class="close-button" @click=${this.toggleChat}>×</button>
            </div>
            
            <div class="chat-messages">
              ${this.messages.map(message => html`
                <div class="message ${message.type}">
                  ${message.type === 'loading' ? html`
                    ${message.content}
                    <div class="loading-dots">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                  ` : html`
                    ${message.content}
                  `}
                </div>
              `)}
            </div>
            
            <div class="chat-input">
              <input
                type="text"
                placeholder="Type your message..."
                .value=${this.currentMessage}
                @input=${this.handleInputChange}
                @keypress=${this.handleKeyPress}
                ?disabled=${this.isLoading}
              />
              <button 
                class="send-button"
                @click=${this.sendMessage}
                ?disabled=${!this.currentMessage.trim() || this.isLoading}
              >
                →
              </button>
            </div>
          </div>
        ` : ''}
        
        <button class="chat-button" @click=${this.toggleChat}>
          💬
        </button>
      </div>
    `
  }
}

customElements.define('support-pilot-widget', SupportPilotWidget)

// Auto-initialize widget when script loads
window.addEventListener('DOMContentLoaded', () => {
  const script = document.currentScript
  const shopId = script?.getAttribute('data-shop-id')
  const theme = script?.getAttribute('data-theme') || 'default'
  
  if (shopId) {
    const widget = document.createElement('support-pilot-widget')
    widget.shopId = shopId
    widget.theme = theme
    document.body.appendChild(widget)
  }
})
