// Tools - פונקציות שהבוט יכול להשתמש בהן

export interface Tool {
  name: string
  description: string
  parameters: {
    type: string
    properties: Record<string, { type: string; description: string }>
    required: string[]
  }
}

// רשימת כל ה-Tools הזמינים
export const tools: Tool[] = [
  {
    name: 'get_current_time',
    description: 'קבל את השעה הנוכחית',
    parameters: {
      type: 'object',
      properties: {},
      required: [],
    },
  },
  {
    name: 'get_current_date',
    description: 'קבל את התאריך הנוכחי',
    parameters: {
      type: 'object',
      properties: {},
      required: [],
    },
  },
  {
    name: 'calculate',
    description: 'חשב פעולה מתמטית',
    parameters: {
      type: 'object',
      properties: {
        expression: {
          type: 'string',
          description: 'ביטוי מתמטי (לדוגמה: "2+2" או "10*5")',
        },
      },
      required: ['expression'],
    },
  },
  {
    name: 'get_weather',
    description: 'קבל מידע על מזג האוויר (סימולציה)',
    parameters: {
      type: 'object',
      properties: {
        city: {
          type: 'string',
          description: 'שם העיר',
        },
      },
      required: ['city'],
    },
  },
  {
    name: 'search_web',
    description: 'חפש מידע ברשת (סימולציה)',
    parameters: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'מה לחפש',
        },
      },
      required: ['query'],
    },
  },
]

// הפעלת Tool
export async function executeTool(
  toolName: string,
  toolInput: Record<string, string>
): Promise<string> {
  try {
    switch (toolName) {
      case 'get_current_time':
        return getCurrentTime()

      case 'get_current_date':
        return getCurrentDate()

      case 'calculate':
        return calculate(toolInput.expression)

      case 'get_weather':
        return getWeather(toolInput.city)

      case 'search_web':
        return searchWeb(toolInput.query)

      default:
        return `❌ Tool לא קיים: ${toolName}`
    }
  } catch (error) {
    return `❌ שגיאה בהפעלת Tool: ${error}`
  }
}

// ==================== Tools Implementation ====================

function getCurrentTime(): string {
  const now = new Date()
  return `🕐 השעה הנוכחית: ${now.toLocaleTimeString('he-IL')}`
}

function getCurrentDate(): string {
  const now = new Date()
  return `📅 התאריך הנוכחי: ${now.toLocaleDateString('he-IL')}`
}

function calculate(expression: string): string {
  try {
    // בדיקת בטיחות - רק מספרים וסימנים מתמטיים
    if (!/^[\d+\-*/().\s]+$/.test(expression)) {
      return '❌ ביטוי לא חוקי'
    }

    // eslint-disable-next-line no-eval
    const result = eval(expression)

    if (typeof result !== 'number') {
      return '❌ התוצאה חייבת להיות מספר'
    }

    return `🔢 התוצאה: ${result}`
  } catch (error) {
    return `❌ שגיאה בחישוב: ${error}`
  }
}

function getWeather(city: string): string {
  const weatherData: Record<string, string> = {
    ירושלים: '☀️ בירושלים: 25°C, מעונן',
    תל_אביב: '🌞 בתל אביב: 28°C, צח ויפה',
    חיפה: '⛅ בחיפה: 24°C, רוחות קלות',
    באר_שבע: '🌡️ בבאר שבע: 30°C, חם מאוד',
  }

  const normalizedCity = city.replace(' ', '_')
  return weatherData[normalizedCity] || `🌍 מזג אוויר בערך: לא מידע זמין עבור ${city}`
}

function searchWeb(query: string): string {
  const mockResults: Record<string, string> = {
    react: '⚛️ React היא ספרייה JavaScript לבניית ממשקי משתמש',
    typescript:
      '📘 TypeScript היא שפה המורחבת JavaScript עם Type System',
    openai: '🤖 OpenAI היא חברה המפתחת מודלים של AI מתקדמים',
    israel: '🇮🇱 ישראל היא מדינה בתרומה האמצעית',
  }

  const key = query.toLowerCase()
  return mockResults[key] || `🔍 תוצאות חיפוש עבור: "${query}" - לא מידע זמין`
}
