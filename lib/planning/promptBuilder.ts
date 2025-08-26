import { Character, ImageGenerationSpec } from '@/types'

/**
 * Build a comic-specific prompt for Stable Diffusion
 */
export function buildComicPrompt(
  scene: string, 
  characters: string[], 
  style: 'comic' | 'manga' | 'cartoon' | 'realistic' = 'comic'
): string {
  const basePrompts = {
    comic: "cinematic comic panel, cel-shaded, bold inking, dynamic lighting, vibrant colors, American comic book style",
    manga: "manga panel, black and white screentone, detailed lineart, Japanese manga style, expressive characters",
    cartoon: "animated cartoon style, bright colors, clean lines, simplified forms, cartoon illustration",
    realistic: "photorealistic comic panel, detailed rendering, cinematic lighting, high quality photography style"
  }

  let prompt = basePrompts[style]
  prompt += `. Scene: ${scene}`
  
  if (characters.length > 0) {
    prompt += `. Characters: ${characters.join(", ")}`
  }
  
  return prompt
}

/**
 * Build an advanced comic prompt with full character and scene details
 */
export function buildAdvancedComicPrompt(spec: ImageGenerationSpec): string {
  const stylePrompts = {
    comic: "cinematic comic panel, cel-shaded, bold inking, manga screentone, dynamic lighting, vibrant colors",
    manga: "manga panel, black and white screentone, detailed lineart, Japanese manga style, expressive faces",
    cartoon: "animated cartoon style, bright colors, clean lines, simplified character design",
    realistic: "photorealistic comic panel, detailed rendering, cinematic lighting, professional photography"
  }

  const cameraAngles = {
    'close-up': 'close-up shot, detailed facial expression',
    'medium shot': 'medium shot, waist up view',
    'wide shot': 'wide shot, full scene view',
    'establishing': 'establishing shot, panoramic view',
    'over shoulder': 'over the shoulder shot, dramatic angle',
    'birds eye': 'birds eye view, top down perspective',
    'worms eye': 'worms eye view, low angle dramatic shot'
  }

  const moodAdjectives = {
    happy: 'bright, cheerful, uplifting',
    sad: 'melancholic, somber, muted colors',
    tense: 'dramatic shadows, high contrast, suspenseful',
    mysterious: 'dark atmosphere, mysterious lighting',
    action: 'dynamic motion, speed lines, energetic',
    peaceful: 'calm, serene, soft lighting',
    romantic: 'warm lighting, soft focus, intimate',
    scary: 'dark, ominous, high contrast shadows'
  }

  // Start with style
  let prompt = stylePrompts[spec.style as keyof typeof stylePrompts] || stylePrompts.comic

  // Add scene description
  prompt += `. Scene: ${spec.prompt}`

  // Add detailed character descriptions
  if (spec.characters && spec.characters.length > 0) {
    const characterDescs = spec.characters.map(char => {
      let desc = char.name
      if (char.appearance?.age) desc += `, ${char.appearance.age}`
      if (char.appearance?.gender) desc += ` ${char.appearance.gender}`
      if (char.appearance?.hair) desc += ` with ${char.appearance.hair}`
      if (char.appearance?.outfit) desc += ` wearing ${char.appearance.outfit}`
      if (char.appearance?.uniqueItem) desc += ` holding ${char.appearance.uniqueItem}`
      return desc
    })
    prompt += `. Characters: ${characterDescs.join(' and ')}`
  }

  // Add setting
  if (spec.setting && spec.setting !== 'indoor scene') {
    prompt += `. Setting: ${spec.setting}`
  }

  // Add camera angle
  const cameraDesc = cameraAngles[spec.cameraAngle as keyof typeof cameraAngles]
  if (cameraDesc) {
    prompt += `. Camera: ${cameraDesc}`
  }

  // Add mood
  const moodDesc = moodAdjectives[spec.mood as keyof typeof moodAdjectives]
  if (moodDesc && spec.mood !== 'neutral') {
    prompt += `. Mood: ${moodDesc} atmosphere`
  }

  return prompt
}

/**
 * Build negative prompt to avoid common issues in comic generation
 */
export function buildNegativePrompt(style: string = 'comic'): string {
  const commonNegatives = [
    'low quality', 'worst quality', 'blurry', 'out of focus',
    'text artifact', 'watermark', 'signature',
    'extra fingers', 'deformed hands', 'mutated hands',
    'poorly drawn hands', 'poorly drawn face',
    'mutation', 'deformed', 'ugly', 'bad anatomy',
    'bad proportions', 'extra limbs', 'cloned face',
    'disfigured', 'malformed limbs', 'missing arms',
    'missing legs', 'extra arms', 'extra legs',
    'fused fingers', 'too many fingers'
  ]

  const styleSpecificNegatives = {
    comic: ['realistic photography', 'photorealistic'],
    manga: ['color', 'full color', 'vibrant colors'],
    cartoon: ['realistic', 'photorealistic', 'detailed rendering'],
    realistic: ['cartoon', 'anime', 'cel-shaded']
  }

  const negatives = [...commonNegatives]
  const styleNegs = styleSpecificNegatives[style as keyof typeof styleSpecificNegatives]
  if (styleNegs) {
    negatives.push(...styleNegs)
  }

  return negatives.join(', ')
}

/**
 * Optimize prompt for specific models
 */
export function optimizePromptForModel(prompt: string, modelName: string = ''): string {
  const lowerModel = modelName.toLowerCase()
  
  // Anything V5 optimizations
  if (lowerModel.includes('anything')) {
    return `(${prompt}), masterpiece, best quality, highly detailed`
  }
  
  // Comic Diffusion optimizations
  if (lowerModel.includes('comic')) {
    return `${prompt}, comic book art, professional comic illustration`
  }
  
  // Manga specific models
  if (lowerModel.includes('manga') || lowerModel.includes('anime')) {
    return `${prompt}, anime art style, high quality anime illustration`
  }
  
  return prompt
}

/**
 * Generate style-appropriate technical parameters
 */
export function getStyleParameters(style: string) {
  const params = {
    comic: {
      steps: 28,
      cfgScale: 7.0,
      sampler: "DPM++ 2M Karras",
      width: 768,
      height: 1024
    },
    manga: {
      steps: 25,
      cfgScale: 6.5,
      sampler: "Euler a",
      width: 768,
      height: 1024
    },
    cartoon: {
      steps: 20,
      cfgScale: 6.0,
      sampler: "DPM++ SDE",
      width: 768,
      height: 1024
    },
    realistic: {
      steps: 35,
      cfgScale: 8.0,
      sampler: "DPM++ 2M Karras",
      width: 768,
      height: 1024
    }
  }

  return params[style as keyof typeof params] || params.comic
}
