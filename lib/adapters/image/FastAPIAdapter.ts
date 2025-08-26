import { ImageAdapter } from './ImageAdapter'
import { ImageGenerationSpec, ImageResult } from '@/types'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000'

export class FastAPIAdapter extends ImageAdapter {
  async generate(spec: ImageGenerationSpec): Promise<ImageResult> {
    try {
      this.validateSpec(spec)

      // Build enhanced prompt for comic generation
      const comicPrompt = this.buildComicPrompt(spec)
      
      const payload = {
        prompt: comicPrompt,
        negative_prompt: this.buildNegativePrompt(spec.style),
        seed: spec.seed || Math.floor(Math.random() * 2147483647),
        steps: this.getOptimalSteps(spec.style),
        guidance: this.getOptimalGuidance(spec.style),
        width: 832,
        height: 1216,
        panel_id: `panel_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      }

      console.log('Sending request to FastAPI backend:', {
        url: `${API_BASE_URL}/generate`,
        prompt: payload.prompt.substring(0, 100) + '...',
        style: spec.style
      })

      const response = await fetch(`${API_BASE_URL}/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`FastAPI error ${response.status}: ${errorText}`)
      }

      const result = await response.json()
      
      // Convert relative URL to absolute
      const imageUrl = result.imageUrl.startsWith('/') 
        ? `${API_BASE_URL}${result.imageUrl}`
        : result.imageUrl

      return {
        dataUrl: imageUrl,
        seed: result.seed,
        promptUsed: payload.prompt,
        url: imageUrl
      }
    } catch (error) {
      console.error('FastAPIAdapter error:', error)
      return {
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      }
    }
  }

  private buildComicPrompt(spec: ImageGenerationSpec): string {
    let prompt = spec.prompt

    // Add comic-specific styling
    const comicStyles = {
      comic: 'American comic book style, bold outlines, cel-shaded, vibrant colors',
      manga: 'Japanese manga style, detailed line art, screentone shading',
      cartoon: 'animated cartoon style, clean lines, bright colors',
      realistic: 'photorealistic comic panel, cinematic lighting'
    }

    prompt += `, ${comicStyles[spec.style as keyof typeof comicStyles] || comicStyles.comic}`

    // Add characters if present
    if (spec.characters && spec.characters.length > 0) {
      const characterDescs = spec.characters.map(char => {
        let desc = char.name
        if (char.appearance?.age) desc += `, ${char.appearance.age}`
        if (char.appearance?.gender) desc += ` ${char.appearance.gender}`
        if (char.appearance?.hair) desc += ` with ${char.appearance.hair}`
        if (char.appearance?.outfit) desc += ` wearing ${char.appearance.outfit}`
        return desc
      })
      prompt += `, featuring ${characterDescs.join(' and ')}`
    }

    // Add setting
    if (spec.setting && spec.setting !== 'indoor scene') {
      prompt += `, in ${spec.setting}`
    }

    // Add camera angle
    if (spec.cameraAngle) {
      prompt += `, ${spec.cameraAngle}`
    }

    // Add mood
    if (spec.mood && spec.mood !== 'neutral') {
      prompt += `, ${spec.mood} atmosphere`
    }

    return prompt
  }

  private buildNegativePrompt(style: string): string {
    const baseNegative = [
      'lowres', 'bad anatomy', 'bad hands', 'text', 'error',
      'missing fingers', 'extra digit', 'fewer digits', 'cropped',
      'worst quality', 'low quality', 'jpeg artifacts',
      'signature', 'watermark', 'username', 'blurry',
      'extra limbs', 'deformed', 'disfigured'
    ]

    const styleSpecific = {
      comic: ['photorealistic', 'realistic photography'],
      manga: ['color', 'full color'],
      cartoon: ['realistic', 'photorealistic'],
      realistic: ['cartoon', 'anime']
    }

    const negatives = [...baseNegative]
    const styleNegs = styleSpecific[style as keyof typeof styleSpecific]
    if (styleNegs) {
      negatives.push(...styleNegs)
    }

    return negatives.join(', ')
  }

  private getOptimalSteps(style: string): number {
    const stepsByStyle = {
      comic: 25,
      manga: 30,
      cartoon: 20,
      realistic: 35
    }
    return stepsByStyle[style as keyof typeof stepsByStyle] || 25
  }

  private getOptimalGuidance(style: string): number {
    const guidanceByStyle = {
      comic: 7.5,
      manga: 8.0,
      cartoon: 6.5,
      realistic: 9.0
    }
    return guidanceByStyle[style as keyof typeof guidanceByStyle] || 7.5
  }

  /**
   * Test connection to FastAPI backend
   */
  async testConnection(): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/health`)
      return response.ok
    } catch (error) {
      console.error('Failed to connect to FastAPI backend:', error)
      return false
    }
  }

  /**
   * Get backend health status
   */
  async getHealthStatus(): Promise<any> {
    try {
      const response = await fetch(`${API_BASE_URL}/health`)
      if (!response.ok) return null
      return await response.json()
    } catch (error) {
      console.error('Failed to get health status:', error)
      return null
    }
  }
}
