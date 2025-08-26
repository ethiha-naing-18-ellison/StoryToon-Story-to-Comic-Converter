import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { splitIntoScenes } from '@/lib/nlp/sceneSplitter'
import { extractDialogues } from '@/lib/nlp/dialogueExtractor'
import { extractCharacters } from '@/lib/nlp/characterExtractor'

const parseRequestSchema = z.object({
  storyText: z.string().min(1, 'Story text is required')
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { storyText } = parseRequestSchema.parse(body)

    // Step 1: Split story into scenes
    const scenes = splitIntoScenes(storyText)
    
    // Step 2: Extract character names from all scenes
    const allCharacterNames = new Set<string>()
    scenes.forEach(scene => {
      scene.characters.forEach(char => allCharacterNames.add(char))
    })
    
    // Step 3: Create character profiles
    const characters = extractCharacters(storyText, Array.from(allCharacterNames))
    
    // Step 4: Extract dialogues for each scene
    const scenesWithDialogues = scenes.map(scene => ({
      ...scene,
      dialogues: extractDialogues(scene.text, scene.characters)
    }))

    return NextResponse.json({
      success: true,
      scenes: scenesWithDialogues,
      characters,
      stats: {
        totalScenes: scenes.length,
        totalCharacters: characters.length,
        totalDialogues: scenesWithDialogues.reduce((sum, scene) => sum + scene.dialogues.length, 0)
      }
    })
  } catch (error) {
    console.error('Parse API error:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json({
        success: false,
        error: 'Invalid request data',
        details: error.errors
      }, { status: 400 })
    }
    
    return NextResponse.json({
      success: false,
      error: 'Failed to parse story'
    }, { status: 500 })
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'Story Parser API',
    version: '1.0.0',
    endpoints: {
      parse: 'POST /api/parse - Parse story text into scenes and characters'
    }
  })
}
