import { ImageAdapter } from './ImageAdapter'
import { ImageGenerationSpec, ImageResult } from '@/types'

export class MockAdapter extends ImageAdapter {
  async generate(spec: ImageGenerationSpec): Promise<ImageResult> {
    this.validateSpec(spec)
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Generate a placeholder SVG
    const svg = this.generatePlaceholderSVG(spec)
    
    // Properly encode the SVG for data URL
    const encodedSvg = encodeURIComponent(svg)
    const dataUrl = `data:image/svg+xml,${encodedSvg}`
    
    return {
      dataUrl,
      seed: spec.seed || Math.floor(Math.random() * 10000)
    }
  }
  
  private generatePlaceholderSVG(spec: ImageGenerationSpec): string {
    const width = 400
    const height = 300
    const colors = this.getThemeColors(spec.style)
    
    // Extract key elements from prompt and clean them
    const characters = this.cleanText(spec.characters.map(c => c.name).join(', ') || 'Characters')
    const scene = this.cleanText(spec.prompt.substring(0, 40) + (spec.prompt.length > 40 ? '...' : ''))
    const setting = this.cleanText(spec.setting || 'Scene')
    const mood = this.cleanText(spec.mood || 'Neutral')
    const camera = this.cleanText(spec.cameraAngle || 'Medium shot')
    
    return `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:${colors.bg1};stop-opacity:1" />
            <stop offset="100%" style="stop-color:${colors.bg2};stop-opacity:1" />
          </linearGradient>
        </defs>
        
        <rect width="100%" height="100%" fill="url(#bg)"/>
        
        <rect x="2" y="2" width="${width-4}" height="${height-4}" 
              fill="none" stroke="${colors.border}" stroke-width="3" rx="8"/>
        
        <rect x="20" y="20" width="${width-40}" height="30" 
              fill="${colors.titleBg}" rx="4" opacity="0.9"/>
        <text x="${width/2}" y="38" text-anchor="middle" 
              font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="${colors.text}">
          ${scene}
        </text>
        
        <rect x="20" y="60" width="${width-40}" height="25" 
              fill="${colors.charBg}" rx="4" opacity="0.8"/>
        <text x="${width/2}" y="76" text-anchor="middle" 
              font-family="Arial, sans-serif" font-size="12" fill="${colors.text}">
          Characters: ${characters}
        </text>
        
        ${this.generateCharacterShapes(spec.characters, width, height, colors)}
        
        <rect x="20" y="${height-50}" width="${width-40}" height="20" 
              fill="${colors.settingBg}" rx="4" opacity="0.7"/>
        <text x="${width/2}" y="${height-38}" text-anchor="middle" 
              font-family="Arial, sans-serif" font-size="11" fill="${colors.text}">
          ${setting} - ${mood} - ${camera}
        </text>
        
        <text x="${width-10}" y="${height-10}" text-anchor="end" 
              font-family="Arial, sans-serif" font-size="10" fill="${colors.text}" opacity="0.6">
          ${spec.style}
        </text>
        
        <text x="10" y="${height-10}" 
              font-family="Arial, sans-serif" font-size="10" fill="${colors.text}" opacity="0.4">
          StoryToon Mock
        </text>
      </svg>`
  }
  
  private generateCharacterShapes(characters: any[], width: number, height: number, colors: any): string {
    if (characters.length === 0) return ''
    
    const shapes = []
    const centerY = height / 2 + 20
    const spacing = Math.min(80, (width - 100) / characters.length)
    const startX = (width - (characters.length - 1) * spacing) / 2
    
    characters.forEach((char, index) => {
      const x = startX + index * spacing
      const color = char.appearance?.colorPalette?.[0] || colors.character
      const name = this.cleanText(char.name)
      
      shapes.push(`<circle cx="${x}" cy="${centerY - 30}" r="15" 
                fill="${color}" stroke="${colors.border}" stroke-width="2" opacity="0.8"/>
        <rect x="${x - 12}" y="${centerY - 10}" width="24" height="40" 
              fill="${color}" stroke="${colors.border}" stroke-width="1.5" 
              rx="4" opacity="0.7"/>
        <text x="${x}" y="${centerY + 50}" text-anchor="middle" 
              font-family="Arial, sans-serif" font-size="10" fill="${colors.text}">
          ${name}
        </text>`)
    })
    
    return shapes.join('')
  }
  
  private cleanText(text: string): string {
    // Remove problematic characters that could break SVG or encoding
    return text
      .replace(/[<>&"']/g, '') // Remove XML/HTML characters
      .replace(/[\u0000-\u001F\u007F-\u009F]/g, '') // Remove control characters
      .trim()
  }
  
  private getThemeColors(style: string) {
    const themes = {
      comic: {
        bg1: '#1e3a8a',
        bg2: '#3b82f6',
        border: '#ffffff',
        text: '#ffffff',
        titleBg: '#1f2937',
        charBg: '#374151',
        settingBg: '#4b5563',
        character: '#fbbf24',
        grid: '#ffffff'
      },
      manga: {
        bg1: '#374151',
        bg2: '#6b7280',
        border: '#000000',
        text: '#000000',
        titleBg: '#f3f4f6',
        charBg: '#e5e7eb',
        settingBg: '#d1d5db',
        character: '#ef4444',
        grid: '#000000'
      },
      cartoon: {
        bg1: '#7c3aed',
        bg2: '#a855f7',
        border: '#ffffff',
        text: '#ffffff',
        titleBg: '#581c87',
        charBg: '#7c2d12',
        settingBg: '#92400e',
        character: '#22d3ee',
        grid: '#ffffff'
      },
      realistic: {
        bg1: '#0f172a',
        bg2: '#1e293b',
        border: '#e2e8f0',
        text: '#e2e8f0',
        titleBg: '#334155',
        charBg: '#475569',
        settingBg: '#64748b',
        character: '#06b6d4',
        grid: '#475569'
      }
    }
    
    return themes[style as keyof typeof themes] || themes.comic
  }
  
  private truncateText(text: string, maxLength: number): string {
    const cleaned = this.cleanText(text)
    if (cleaned.length <= maxLength) return cleaned
    return cleaned.substring(0, maxLength - 3) + '...'
  }
}
