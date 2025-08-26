import { NextRequest, NextResponse } from 'next/server'
import { LocalSDAdapter } from '@/lib/adapters/image/LocalSDAdapter'

export async function GET() {
  try {
    const adapter = new LocalSDAdapter()
    
    // Test connection
    const isConnected = await adapter.testConnection()
    
    if (!isConnected) {
      return NextResponse.json({
        success: false,
        connected: false,
        error: 'Cannot connect to Stable Diffusion WebUI',
        baseUrl: process.env.LOCAL_SD_BASE_URL || 'http://127.0.0.1:7860',
        message: 'Make sure AUTOMATIC1111 WebUI is running with --api flag'
      }, { status: 503 })
    }
    
    // Get available models
    const models = await adapter.getAvailableModels()
    
    return NextResponse.json({
      success: true,
      connected: true,
      baseUrl: process.env.LOCAL_SD_BASE_URL || 'http://127.0.0.1:7860',
      currentModel: process.env.LOCAL_SD_MODEL || 'default',
      availableModels: models,
      config: {
        steps: process.env.LOCAL_SD_STEPS || '24',
        cfgScale: process.env.LOCAL_SD_CFG_SCALE || '6.5',
        sampler: process.env.LOCAL_SD_SAMPLER || 'DPM++ 2M Karras',
        width: process.env.LOCAL_SD_WIDTH || '768',
        height: process.env.LOCAL_SD_HEIGHT || '1024'
      }
    })
  } catch (error) {
    console.error('Test SD API error:', error)
    
    return NextResponse.json({
      success: false,
      connected: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      baseUrl: process.env.LOCAL_SD_BASE_URL || 'http://127.0.0.1:7860'
    }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { prompt } = await request.json()
    
    if (!prompt) {
      return NextResponse.json({
        success: false,
        error: 'Prompt is required'
      }, { status: 400 })
    }
    
    const adapter = new LocalSDAdapter()
    
    // Test generation with a simple prompt
    const testSpec = {
      prompt: prompt || 'a simple comic panel test',
      style: 'comic',
      characters: [],
      setting: 'test scene',
      mood: 'neutral',
      cameraAngle: 'medium shot',
      seed: 42
    }
    
    const result = await adapter.generate(testSpec)
    
    if (result.error) {
      return NextResponse.json({
        success: false,
        error: result.error
      }, { status: 500 })
    }
    
    return NextResponse.json({
      success: true,
      message: 'Test generation successful',
      imageDataUrl: result.dataUrl || result.imageBase64,
      seed: result.seed,
      promptUsed: result.promptUsed
    })
  } catch (error) {
    console.error('Test SD generation error:', error)
    
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
