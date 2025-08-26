import { Dialogue } from '@/types'

export function extractDialogues(text: string, characters: string[]): Dialogue[] {
  const dialogues: Dialogue[] = []
  
  // Pattern 1: "Direct quotes" with speaker attribution
  const quotedDialogue = text.match(/"[^"]+"/g) || []
  
  quotedDialogue.forEach((quote, index) => {
    const cleanQuote = quote.replace(/"/g, '').trim()
    if (cleanQuote.length === 0) return
    
    const speaker = findSpeaker(text, quote, characters)
    const balloonType = inferBalloonType(cleanQuote, text)
    
    dialogues.push({
      id: `dialogue-${index + 1}`,
      speaker,
      text: cleanQuote,
      balloonType
    })
  })
  
  // Pattern 2: Speaker: "dialogue" format
  const colonDialogue = text.match(/(\w+):\s*"([^"]+)"/g) || []
  
  colonDialogue.forEach((match, index) => {
    const colonMatch = match.match(/(\w+):\s*"([^"]+)"/)
    if (!colonMatch) return
    
    const speaker = colonMatch[1]
    const dialogue = colonMatch[2].trim()
    
    if (dialogue.length === 0) return
    
    // Avoid duplicates from quoted dialogue
    const exists = dialogues.some(d => d.text === dialogue)
    if (exists) return
    
    dialogues.push({
      id: `dialogue-colon-${index + 1}`,
      speaker: characters.includes(speaker) ? speaker : undefined,
      text: dialogue,
      balloonType: 'speech'
    })
  })
  
  // Pattern 3: Narrative descriptions
  const narrativePatterns = [
    /^[A-Z][^.!?]*[.!?]/gm, // Sentences starting with capital letters
  ]
  
  narrativePatterns.forEach(pattern => {
    const matches = text.match(pattern) || []
    matches.forEach((match, index) => {
      const sentence = match.trim()
      
      // Skip if it contains dialogue quotes
      if (sentence.includes('"')) return
      
      // Skip if it's too long (likely not suitable for a balloon)
      if (sentence.length > 100) return
      
      // Check if it's a good narrative caption
      if (isNarrativeCaption(sentence)) {
        dialogues.push({
          id: `narration-${index + 1}`,
          text: sentence,
          balloonType: 'narration'
        })
      }
    })
  })
  
  return dialogues.slice(0, 6) // Limit to 6 dialogues per scene
}

function findSpeaker(text: string, quote: string, characters: string[]): string | undefined {
  const quoteIndex = text.indexOf(quote)
  if (quoteIndex === -1) return undefined
  
  // Look for speaker before the quote
  const beforeQuote = text.substring(Math.max(0, quoteIndex - 100), quoteIndex)
  const afterQuote = text.substring(quoteIndex + quote.length, quoteIndex + quote.length + 100)
  
  // Pattern: Name said "quote"
  const beforePatterns = [
    /(\w+)\s+said\s*$/i,
    /(\w+)\s+replied\s*$/i,
    /(\w+)\s+asked\s*$/i,
    /(\w+)\s+whispered\s*$/i,
    /(\w+)\s+shouted\s*$/i,
    /(\w+)\s*:?\s*$/
  ]
  
  for (const pattern of beforePatterns) {
    const match = beforeQuote.match(pattern)
    if (match && characters.includes(match[1])) {
      return match[1]
    }
  }
  
  // Pattern: "quote," said Name
  const afterPatterns = [
    /^\s*,?\s*said\s+(\w+)/i,
    /^\s*,?\s*replied\s+(\w+)/i,
    /^\s*,?\s*(\w+)\s+said/i
  ]
  
  for (const pattern of afterPatterns) {
    const match = afterQuote.match(pattern)
    if (match && characters.includes(match[1])) {
      return match[1]
    }
  }
  
  return undefined
}

function inferBalloonType(dialogue: string, context: string): 'speech' | 'thought' | 'narration' {
  // Check for thought indicators
  const thoughtIndicators = [
    'thought', 'wondered', 'considered', 'realized', 'remembered'
  ]
  
  for (const indicator of thoughtIndicators) {
    if (context.toLowerCase().includes(indicator)) {
      return 'thought'
    }
  }
  
  // Check for internal dialogue patterns
  if (dialogue.match(/^(I|What|Why|How|Where|When|Who)/)) {
    const contextBefore = context.substring(
      Math.max(0, context.indexOf(dialogue) - 50),
      context.indexOf(dialogue)
    )
    
    if (contextBefore.includes('thought') || contextBefore.includes('wondered')) {
      return 'thought'
    }
  }
  
  // Default to speech
  return 'speech'
}

function isNarrativeCaption(sentence: string): boolean {
  // Good narrative captions are usually:
  // - Descriptive actions
  // - Setting descriptions
  // - Short and concise
  
  const narrativePatterns = [
    /^(A|The)\s+\w+\s+(was|were|had|stood|sat|lay|moved)/,
    /^(Morning|Evening|Night|Later|Meanwhile|Suddenly)/,
    /^(Inside|Outside|In the|At the)/,
    /\b(grumbled|spilled|clicked|chimed)\b/
  ]
  
  return narrativePatterns.some(pattern => pattern.test(sentence)) &&
         sentence.length <= 80 &&
         !sentence.includes('"')
}
