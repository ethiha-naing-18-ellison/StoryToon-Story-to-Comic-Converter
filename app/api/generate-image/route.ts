import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { MockAdapter } from '@/lib/adapters/image/MockAdapter'
import { LocalSDAdapter } from '@/lib/adapters/image/LocalSDAdapter'
import { FastAPIAdapter } from '@/lib/adapters/image/FastAPIAdapter'
import { ImageAdapter } from '@/lib/adapters/image/ImageAdapter'
import { ImageGenerationSpec } from '@/types'

const generateImageRequestSchema = z.object({
  panel: z.object({
    id: z.string(),
    sceneSummary: z.string(),
    charactersInFrame: z.array(z.string()),
    cameraHint: z.string().optional(),
    bgPrompt: z.string().optional()
  }),
  characters: z.array(z.object({
    id: z.string(),
    name: z.string(),
    appearance: z.object({
      hair: z.string().optional(),
      outfit: z.string().optional(),
      colorPalette: z.array(z.string()).optional(),
      uniqueItem: z.string().optional(),
      age: z.string().optional(),
      gender: z.string().optional()
    }).optional(),
    seed: z.number().optional()
  })),
  style: z.enum(['comic', 'manga', 'cartoon', 'realistic']),
  provider: z.enum(['mock', 'local', 'fastapi', 'openai', 'stability', 'flux']).default('mock')
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { panel, characters, style, provider } = generateImageRequestSchema.parse(body)

    // Build image generation specification
    const spec: ImageGenerationSpec = {
      prompt: panel.sceneSummary,
      style,
      characters: characters.filter(char => 
        panel.charactersInFrame.includes(char.name)
      ),
      setting: panel.bgPrompt || 'indoor scene',
      mood: 'neutral',
      cameraAngle: panel.cameraHint || 'medium shot',
      seed: Math.floor(Math.random() * 10000)
    }

    // Get the adapter based on provider
    function getAdapter(requestedProvider: string): ImageAdapter {
      const envProvider = process.env.IMAGE_PROVIDER || 'mock'
      const actualProvider = requestedProvider || envProvider
      
      switch (actualProvider) {
        case 'local':
          return new LocalSDAdapter()
        case 'fastapi':
          return new FastAPIAdapter()
        case 'mock':
          return new MockAdapter()
        case 'openai':
          // TODO: Implement OpenAI adapter
          throw new Error('OpenAI adapter not yet implemented')
        case 'stability':
          // TODO: Implement Stability adapter
          throw new Error('Stability adapter not yet implemented')
        case 'flux':
          // TODO: Implement Flux adapter
          throw new Error('Flux adapter not yet implemented')
        default:
          return new MockAdapter()
      }
    }

    const adapter = getAdapter(provider)

    const result = await adapter.generate(spec)

    if (result.error) {
      return NextResponse.json({
        success: false,
        error: result.error
      }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      imageUrl: result.url,
      imageDataUrl: result.dataUrl || result.imageBase64,
      seed: result.seed,
      provider: process.env.IMAGE_PROVIDER || provider,
      promptUsed: result.promptUsed,
      spec: {
        prompt: spec.prompt,
        style: spec.style,
        characters: spec.characters.length
      }
    })
  } catch (error) {
    console.error('Generate image API error:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json({
        success: false,
        error: 'Invalid request data',
        details: error.errors
      }, { status: 400 })
    }
    
    return NextResponse.json({
      success: false,
      error: 'Failed to generate image',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'Image Generation API',
    version: '1.0.0',
    providers: ['mock', 'local', 'fastapi', 'openai', 'stability', 'flux'],
    currentProvider: process.env.IMAGE_PROVIDER || 'mock',
    endpoints: {
      generate: 'POST /api/generate-image - Generate image for comic panel'
    },
    localSD: {
      baseUrl: process.env.LOCAL_SD_BASE_URL || 'http://127.0.0.1:7860',
      model: process.env.LOCAL_SD_MODEL || 'not configured'
    }
  })
}
