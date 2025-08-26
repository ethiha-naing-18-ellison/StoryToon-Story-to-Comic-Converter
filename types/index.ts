export interface Character {
  id: string
  name: string
  appearance: {
    hair?: string
    outfit?: string
    colorPalette?: string[]
    uniqueItem?: string
    age?: string
    gender?: string
  }
  seed?: number
  description?: string
}

export interface Dialogue {
  id: string
  speaker?: string
  text: string
  balloonType: 'speech' | 'thought' | 'narration'
  position?: { x: number; y: number }
  size?: { width: number; height: number }
}

export interface Panel {
  id: string
  sceneSummary: string
  charactersInFrame: string[]
  dialogues: Dialogue[]
  cameraHint?: string
  bgPrompt?: string
  imageUrl?: string
  imageDataUrl?: string
  layout?: {
    width: number
    height: number
    x: number
    y: number
  }
}

export interface Scene {
  id: string
  text: string
  summary: string
  characters: string[]
  location?: string
  timeOfDay?: string
  mood?: string
  actions: string[]
}

export interface Project {
  id: string
  title: string
  author: string
  storyText: string
  scenes: Scene[]
  characters: Character[]
  panels: Panel[]
  settings: {
    style: 'comic' | 'manga' | 'cartoon' | 'realistic'
    layout: 'grid' | 'strip' | 'custom'
    panelsPerPage: number
    imageProvider: 'mock' | 'openai' | 'stability' | 'flux'
  }
  createdAt: Date
  updatedAt: Date
}

export interface ImageGenerationSpec {
  prompt: string
  style: string
  characters: Character[]
  setting: string
  mood: string
  cameraAngle: string
  seed?: number
}

export interface ImageResult {
  url?: string
  dataUrl?: string
  error?: string
  seed?: number
  imageBase64?: string
  promptUsed?: string
}

// Extended interface for Stable Diffusion API
export interface ImageSpec {
  prompt: string
  negativePrompt?: string
  width?: number
  height?: number
  steps?: number
  cfgScale?: number
  sampler?: string
  seed?: number
  model?: string
}

export interface BalloonStyle {
  type: 'speech' | 'thought' | 'narration'
  borderColor: string
  backgroundColor: string
  textColor: string
  fontSize: number
  fontFamily: string
  borderWidth: number
  borderRadius: number
  tailLength: number
  tailWidth: number
}

export interface ExportOptions {
  format: 'png' | 'pdf'
  quality: number
  includeMargins: boolean
  pageSize?: 'A4' | 'Letter' | 'Custom'
  customSize?: { width: number; height: number }
}
