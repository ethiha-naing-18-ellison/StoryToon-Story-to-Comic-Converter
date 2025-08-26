import { Character } from '@/types'

export function extractCharacters(text: string, characterNames: string[]): Character[] {
  const characters: Character[] = []
  
  characterNames.forEach((name, index) => {
    const character = createCharacterProfile(name, text, index)
    characters.push(character)
  })
  
  return characters
}

function createCharacterProfile(name: string, text: string, index: number): Character {
  const appearance = extractAppearance(name, text)
  const description = extractDescription(name, text)
  
  return {
    id: `character-${index + 1}`,
    name,
    appearance,
    description,
    seed: generateCharacterSeed(name)
  }
}

function extractAppearance(name: string, text: string): Character['appearance'] {
  const appearance: Character['appearance'] = {}
  
  // Look for descriptions near the character's name
  const nameRegex = new RegExp(`\\b${name}\\b`, 'gi')
  const matches = []
  let match
  
  while ((match = nameRegex.exec(text)) !== null) {
    matches.push(match.index)
  }
  
  // Extract context around character mentions
  const contexts = matches.map(index => {
    const start = Math.max(0, index - 150)
    const end = Math.min(text.length, index + 150)
    return text.substring(start, end).toLowerCase()
  })
  
  const fullContext = contexts.join(' ')
  
  // Extract hair color/style
  const hairPatterns = [
    /blonde?\s+hair/i,
    /brown\s+hair/i,
    /black\s+hair/i,
    /red\s+hair/i,
    /gray\s+hair/i,
    /grey\s+hair/i,
    /curly\s+hair/i,
    /straight\s+hair/i,
    /long\s+hair/i,
    /short\s+hair/i
  ]
  
  for (const pattern of hairPatterns) {
    const match = fullContext.match(pattern)
    if (match) {
      appearance.hair = match[0]
      break
    }
  }
  
  // Extract clothing/outfit
  const clothingPatterns = [
    /wearing\s+([^.!?]*)/i,
    /dressed\s+in\s+([^.!?]*)/i,
    /wore\s+([^.!?]*)/i,
    /(apron|shirt|dress|coat|jacket|hat|glasses)/i
  ]
  
  for (const pattern of clothingPatterns) {
    const match = fullContext.match(pattern)
    if (match) {
      appearance.outfit = match[1] || match[0]
      break
    }
  }
  
  // Extract age indicators
  const agePatterns = [
    /old\s+(man|woman|person)/i,
    /young\s+(man|woman|person)/i,
    /elderly/i,
    /teenager/i,
    /child/i,
    /kid/i
  ]
  
  for (const pattern of agePatterns) {
    const match = fullContext.match(pattern)
    if (match) {
      appearance.age = match[0]
      break
    }
  }
  
  // Extract gender
  const genderPatterns = [
    /\b(he|him|his)\b/i,
    /\b(she|her|hers)\b/i
  ]
  
  const heCount = (fullContext.match(/\b(he|him|his)\b/gi) || []).length
  const sheCount = (fullContext.match(/\b(she|her|hers)\b/gi) || []).length
  
  if (heCount > sheCount) {
    appearance.gender = 'male'
  } else if (sheCount > heCount) {
    appearance.gender = 'female'
  }
  
  // Extract unique items
  const itemPatterns = [
    /holding\s+([^.!?]*)/i,
    /carrying\s+([^.!?]*)/i,
    /with\s+a\s+([^.!?]*)/i
  ]
  
  for (const pattern of itemPatterns) {
    const match = fullContext.match(pattern)
    if (match) {
      const item = match[1].trim()
      if (item.length < 30) {
        appearance.uniqueItem = item
        break
      }
    }
  }
  
  // Generate color palette based on character
  appearance.colorPalette = generateColorPalette(name, fullContext)
  
  return appearance
}

function extractDescription(name: string, text: string): string {
  // Find the first substantial description of the character
  const nameRegex = new RegExp(`\\b${name}\\b`, 'gi')
  let bestDescription = ''
  let match
  
  while ((match = nameRegex.exec(text)) !== null) {
    const start = Math.max(0, match.index - 50)
    const end = Math.min(text.length, match.index + 200)
    const context = text.substring(start, end)
    
    // Look for descriptive sentences
    const sentences = context.split(/[.!?]/)
    for (const sentence of sentences) {
      if (sentence.includes(name) && sentence.length > 20 && sentence.length < 150) {
        if (hasDescriptiveWords(sentence)) {
          if (sentence.length > bestDescription.length) {
            bestDescription = sentence.trim()
          }
        }
      }
    }
  }
  
  return bestDescription || `${name} is a character in the story.`
}

function hasDescriptiveWords(sentence: string): boolean {
  const descriptiveWords = [
    'old', 'young', 'tall', 'short', 'wearing', 'with', 'had', 'was',
    'wiped', 'stared', 'looked', 'smiled', 'grinned', 'sighed'
  ]
  
  return descriptiveWords.some(word => 
    sentence.toLowerCase().includes(word)
  )
}

function generateColorPalette(name: string, context: string): string[] {
  // Base palette generation on name and context
  const colors = {
    warm: ['#8B4513', '#CD853F', '#DEB887', '#F4A460'],
    cool: ['#4682B4', '#5F9EA0', '#708090', '#B0C4DE'],
    earthy: ['#8FBC8F', '#556B2F', '#6B8E23', '#9ACD32'],
    vibrant: ['#FF6347', '#FF7F50', '#FFA500', '#FFD700'],
    muted: ['#696969', '#778899', '#2F4F4F', '#483D8B']
  }
  
  // Choose palette based on character context
  if (context.includes('shop') || context.includes('work')) {
    return colors.earthy
  } else if (context.includes('old') || context.includes('elderly')) {
    return colors.muted
  } else if (context.includes('young') || context.includes('child')) {
    return colors.vibrant
  } else if (context.includes('evening') || context.includes('night')) {
    return colors.cool
  } else {
    return colors.warm
  }
}

function generateCharacterSeed(name: string): number {
  // Generate a consistent seed based on character name
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    const char = name.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash // Convert to 32-bit integer
  }
  
  return Math.abs(hash) % 10000
}
