import { Scene } from '@/types'

export function splitIntoScenes(storyText: string): Scene[] {
  // Clean and normalize the text
  const text = storyText.trim()
  
  // Split by paragraphs and scene markers
  const paragraphs = text
    .split(/\n\s*\n|\n{2,}/)
    .map(p => p.trim())
    .filter(p => p.length > 0)
  
  const scenes: Scene[] = []
  let currentScene = ''
  let sceneIndex = 0
  
  for (const paragraph of paragraphs) {
    // Check for scene markers
    if (isSceneBreaker(paragraph)) {
      if (currentScene.trim()) {
        scenes.push(createScene(currentScene, sceneIndex++))
      }
      currentScene = paragraph
    } else {
      currentScene += (currentScene ? '\n\n' : '') + paragraph
    }
  }
  
  // Add the last scene
  if (currentScene.trim()) {
    scenes.push(createScene(currentScene, sceneIndex))
  }
  
  // If we only have one scene, try to split by dialogue patterns
  if (scenes.length === 1 && scenes[0].text.length > 500) {
    return splitLongScene(scenes[0])
  }
  
  return scenes
}

function isSceneBreaker(text: string): boolean {
  const sceneMarkers = [
    /^(Chapter|Scene|Act)\s+\d+/i,
    /^###/,
    /^\*\s*\*\s*\*/,
    /^---+/,
    /Later that day/i,
    /The next morning/i,
    /Meanwhile/i,
    /Suddenly/i,
    /^Title:/i
  ]
  
  return sceneMarkers.some(marker => marker.test(text.trim()))
}

function createScene(text: string, index: number): Scene {
  const id = `scene-${index + 1}`
  const summary = extractSceneSummary(text)
  const characters = extractCharacterNames(text)
  const location = extractLocation(text)
  const timeOfDay = extractTimeOfDay(text)
  const mood = extractMood(text)
  const actions = extractActions(text)
  
  return {
    id,
    text: text.trim(),
    summary,
    characters,
    location,
    timeOfDay,
    mood,
    actions
  }
}

function splitLongScene(scene: Scene): Scene[] {
  const sentences = scene.text.split(/[.!?]+/).filter(s => s.trim().length > 0)
  const scenes: Scene[] = []
  let currentGroup = ''
  let groupIndex = 0
  
  for (let i = 0; i < sentences.length; i++) {
    const sentence = sentences[i].trim()
    currentGroup += (currentGroup ? '. ' : '') + sentence
    
    // Split on dialogue transitions or action changes
    const nextSentence = sentences[i + 1]
    if (nextSentence) {
      const hasDialogue = /"[^"]*"/.test(currentGroup)
      const nextHasDialogue = /"[^"]*"/.test(nextSentence)
      
      if ((hasDialogue && !nextHasDialogue) || 
          (!hasDialogue && nextHasDialogue) ||
          currentGroup.length > 200) {
        
        scenes.push(createScene(currentGroup + '.', groupIndex++))
        currentGroup = ''
      }
    }
  }
  
  if (currentGroup.trim()) {
    scenes.push(createScene(currentGroup + '.', groupIndex))
  }
  
  return scenes.length > 1 ? scenes : [scene]
}

function extractSceneSummary(text: string): string {
  // Extract first sentence or first 100 characters as summary
  const firstSentence = text.match(/^[^.!?]*[.!?]/)
  if (firstSentence) {
    return firstSentence[0].trim()
  }
  
  return text.substring(0, 100).trim() + (text.length > 100 ? '...' : '')
}

function extractCharacterNames(text: string): string[] {
  const characters = new Set<string>()
  
  // Look for quoted dialogue with speaker attribution
  const dialoguePatterns = [
    /"[^"]*,"\s*said\s+(\w+)/gi,
    /(\w+)\s+said[^.]*"[^"]*"/gi,
    /"[^"]*,"\s*(\w+)\s+replied/gi,
    /(\w+):\s*"[^"]*"/gi
  ]
  
  dialoguePatterns.forEach(pattern => {
    let match
    while ((match = pattern.exec(text)) !== null) {
      const name = match[1]
      if (name && isValidCharacterName(name)) {
        characters.add(name)
      }
    }
  })
  
  // Look for capitalized proper nouns that appear multiple times
  const properNouns = text.match(/\b[A-Z][a-z]+\b/g) || []
  const nameFreq: Record<string, number> = {}
  
  properNouns.forEach(name => {
    if (isValidCharacterName(name)) {
      nameFreq[name] = (nameFreq[name] || 0) + 1
    }
  })
  
  // Add names that appear more than once
  Object.entries(nameFreq).forEach(([name, freq]) => {
    if (freq > 1) {
      characters.add(name)
    }
  })
  
  return Array.from(characters)
}

function isValidCharacterName(name: string): boolean {
  const invalidNames = new Set([
    'The', 'A', 'An', 'And', 'Or', 'But', 'In', 'On', 'At', 'To', 'For',
    'With', 'By', 'From', 'Up', 'About', 'Into', 'Through', 'During',
    'Before', 'After', 'Above', 'Below', 'Between', 'Among', 'That',
    'This', 'These', 'Those', 'He', 'She', 'It', 'They', 'We', 'You',
    'Title', 'Author', 'Chapter', 'Scene'
  ])
  
  return name.length > 1 && 
         name.length < 20 && 
         !invalidNames.has(name) &&
         /^[A-Z][a-z]*$/.test(name)
}

function extractLocation(text: string): string | undefined {
  const locationWords = [
    'shop', 'store', 'house', 'home', 'office', 'park', 'street', 'room',
    'kitchen', 'bedroom', 'garden', 'restaurant', 'cafe', 'school',
    'library', 'hospital', 'church', 'market', 'forest', 'beach'
  ]
  
  for (const word of locationWords) {
    if (text.toLowerCase().includes(word)) {
      return word
    }
  }
  
  return undefined
}

function extractTimeOfDay(text: string): string | undefined {
  const timePatterns = [
    /morning/i,
    /afternoon/i,
    /evening/i,
    /night/i,
    /dawn/i,
    /dusk/i,
    /midnight/i,
    /noon/i
  ]
  
  for (const pattern of timePatterns) {
    if (pattern.test(text)) {
      return text.match(pattern)?.[0].toLowerCase()
    }
  }
  
  return undefined
}

function extractMood(text: string): string | undefined {
  const moodWords = [
    'happy', 'sad', 'angry', 'excited', 'worried', 'calm', 'tense',
    'mysterious', 'romantic', 'scary', 'peaceful', 'chaotic'
  ]
  
  for (const mood of moodWords) {
    if (text.toLowerCase().includes(mood)) {
      return mood
    }
  }
  
  // Detect mood from punctuation and context
  if (text.includes('!')) return 'excited'
  if (text.includes('...')) return 'mysterious'
  if (text.includes('sighed')) return 'sad'
  if (text.includes('grinned') || text.includes('smiled')) return 'happy'
  
  return undefined
}

function extractActions(text: string): string[] {
  const actionWords = [
    'walked', 'ran', 'jumped', 'sat', 'stood', 'looked', 'stared',
    'wiped', 'lifted', 'opened', 'closed', 'turned', 'moved'
  ]
  
  const actions: string[] = []
  
  actionWords.forEach(action => {
    if (text.toLowerCase().includes(action)) {
      actions.push(action)
    }
  })
  
  return actions
}
