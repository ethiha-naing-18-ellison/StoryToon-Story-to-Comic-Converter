import { ImageGenerationSpec, ImageResult } from '@/types'

export abstract class ImageAdapter {
  abstract generate(spec: ImageGenerationSpec): Promise<ImageResult>
  
  protected buildPrompt(spec: ImageGenerationSpec): string {
    const { prompt, style, characters, setting, mood, cameraAngle } = spec
    
    let fullPrompt = prompt
    
    // Add style
    fullPrompt += `, ${style} art style`
    
    // Add characters
    if (characters.length > 0) {
      const characterDescs = characters.map(char => {
        const desc = [char.name]
        if (char.appearance.age) desc.push(char.appearance.age)
        if (char.appearance.gender) desc.push(char.appearance.gender)
        if (char.appearance.hair) desc.push(`with ${char.appearance.hair}`)
        if (char.appearance.outfit) desc.push(`wearing ${char.appearance.outfit}`)
        if (char.appearance.uniqueItem) desc.push(`holding ${char.appearance.uniqueItem}`)
        return desc.join(' ')
      })
      fullPrompt += `, featuring ${characterDescs.join(' and ')}`
    }
    
    // Add setting
    if (setting) {
      fullPrompt += `, in ${setting}`
    }
    
    // Add mood
    if (mood) {
      fullPrompt += `, ${mood} atmosphere`
    }
    
    // Add camera angle
    if (cameraAngle) {
      fullPrompt += `, ${cameraAngle}`
    }
    
    // Add technical specifications
    fullPrompt += ', high quality, detailed, comic book panel, clean lines, vibrant colors'
    
    return fullPrompt
  }
  
  protected validateSpec(spec: ImageGenerationSpec): void {
    if (!spec.prompt || spec.prompt.trim().length === 0) {
      throw new Error('Prompt is required')
    }
    
    if (!spec.style) {
      throw new Error('Style is required')
    }
  }
}
