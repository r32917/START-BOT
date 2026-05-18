import { useState, useRef, useEffect } from 'react'
import './Chatbot.css'
import { tools, executeTool } from './tools'

interface Message {
  id: number
  text: string
  sender: 'user' | 'bot'
  timestamp: Date
}

// SYSTEM PROMPT להנחיית הבוט
const SYSTEM_PROMPT = `אתה עוזר דיגיטלי חכם וידידותי שיכול להפעיל כלים (tools).
- עונה בעברית בלבד
- כשמשתמש שואל משהו שאתה יכול לעשות - השתמש ב-tools המתאימים
- כשמשתמש שואל "מה השעה?" - השתמש ב-tool get_current_time
- כשמשתמש שואל "מה התאריך?" - השתמש ב-tool get_current_date
- כשמשתמש מבקש חישוב - השתמש ב-tool calculate
- כשמשתמש שואל על מזג אוויר - השתמש ב-tool get_weather
- כשמשתמש מבקש חיפוש - השתמש ב-tool search_web
- תמיד עוזר בנימוס וחיוך
- קצר, ברור ותכליתי`

// API Configuration
const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY
const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions'

function Chatbot() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: 'שלום! 👋 אני כאן כדי לעזור לך. איך אני יכול לשמש אותך?',
      sender: 'bot',
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const generateBotResponse = async (
    userMessage: string,
    conversationHistory: Array<{ role: 'user' | 'assistant' | 'system'; content: string }>
  ): Promise<string> => {
    try {
      if (!OPENAI_API_KEY) {
        return '⚠️ API KEY לא מוגדר! אנא הוסף את VITE_OPENAI_API_KEY ב-.env.local'
      }

      // הוסף את Tools להודעה
      const toolsDescription = tools
        .map(
          (tool) =>
            `\n${tool.name}: ${tool.description}\nפרמטרים: ${JSON.stringify(tool.parameters)}`
        )
        .join('\n')

      const systemMessageWithTools = `${SYSTEM_PROMPT}

זמינים לך ה-Tools הבאים:
${toolsDescription}

כאשר אתה רוצה להשתמש ב-tool, השתמש בפורמט הזה בתוך התשובה שלך:
<tool_call>
{"tool": "tool_name", "params": {"key": "value"}}
</tool_call>`

      const response = await fetch(OPENAI_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [
            {
              role: 'system',
              content: systemMessageWithTools,
            },
            ...conversationHistory,
            {
              role: 'user',
              content: userMessage,
            },
          ],
          temperature: 0.7,
          max_tokens: 500,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        console.error('OpenAI API Error:', error)
        return '❌ שגיאה בקבלת תגובה. נסה שוב בעוד רגע.'
      }

      const data = await response.json()
      let botResponse = data.choices[0].message.content || 'לא הצלחתי לקבל תגובה'

      // בדוק אם יש tool_call בתגובה
      const toolCallRegex = /<tool_call>\s*(\{[\s\S]*?\})\s*<\/tool_call>/g
      const toolCalls = [...botResponse.matchAll(toolCallRegex)]

      if (toolCalls.length > 0) {
        let finalResponse = botResponse

        for (const match of toolCalls) {
          try {
            const toolCallObj = JSON.parse(match[1])
            const toolName = toolCallObj.tool
            const toolParams = toolCallObj.params

            // הפעל את ה-Tool
            const toolResult = await executeTool(toolName, toolParams)

            // החלף את ה-tool_call בתוצאה
            finalResponse = finalResponse.replace(match[0], `\n📌 תוצאה: ${toolResult}\n`)
          } catch (e) {
            console.error('Error parsing tool call:', e)
          }
        }

        return finalResponse
      }

      return botResponse
    } catch (error) {
      console.error('Error:', error)
      return '❌ שגיאה בחיבור ל-API. בדוק את המפתח והחיבור לאינטרנט.'
    }
  }

  const handleSendMessage = async () => {
    if (!input.trim()) return

    const userMessage: Message = {
      id: messages.length + 1,
      text: input,
      sender: 'user',
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    try {
      // בנה את ההיסטוריה של השיחה
      const conversationHistory = messages.map((msg) => ({
        role: (msg.sender === 'user' ? 'user' : 'assistant') as 'user' | 'assistant',
        content: msg.text,
      }))

      const botResponseText = await generateBotResponse(input, conversationHistory)
      const botResponse: Message = {
        id: messages.length + 2,
        text: botResponseText,
        sender: 'bot',
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, botResponse])
    } catch (error) {
      console.error('Error:', error)
      const errorMessage: Message = {
        id: messages.length + 2,
        text: '❌ שגיאה בקבלת תגובה',
        sender: 'bot',
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  return (
    <div className="chatbot-container">
      <div className="chatbot-header">
        <h2>💬 צ'אטבוט</h2>
      </div>

      <div className="chatbot-messages">
        {messages.map((msg) => (
          <div key={msg.id} className={`message message-${msg.sender}`}>
            <div className="message-content">
              <p>{msg.text}</p>
              <span className="message-time">
                {msg.timestamp.toLocaleTimeString('he-IL', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="message message-bot">
            <div className="message-content">
              <div className="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="chatbot-input-area">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="כתוב הודעה..."
          disabled={isLoading}
          className="chatbot-input"
        />
        <button
          onClick={handleSendMessage}
          disabled={!input.trim() || isLoading}
          className="chatbot-send-btn"
        >
          שלח
        </button>
      </div>
    </div>
  )
}

export default Chatbot
