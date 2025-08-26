import { ImageAdapter } from "./ImageAdapter";
import { ImageGenerationSpec, ImageResult, ImageSpec } from "@/types";

const BASE_URL = process.env.LOCAL_SD_BASE_URL || "http://127.0.0.1:7860";
const DEFAULT_STEPS = parseInt(process.env.LOCAL_SD_STEPS || "24");
const DEFAULT_CFG = parseFloat(process.env.LOCAL_SD_CFG_SCALE || "6.5");
const DEFAULT_SAMPLER = process.env.LOCAL_SD_SAMPLER || "DPM++ 2M Karras";
const DEFAULT_WIDTH = parseInt(process.env.LOCAL_SD_WIDTH || "768");
const DEFAULT_HEIGHT = parseInt(process.env.LOCAL_SD_HEIGHT || "1024");
const COMIC_STYLE_PROMPT = process.env.COMIC_STYLE_PROMPT || "cinematic comic panel, cel-shaded, bold inking, manga screentone, dynamic lighting, vibrant colors";
const NEGATIVE_PROMPT = process.env.NEGATIVE_PROMPT || "low quality, worst quality, blurry, text artifact, extra fingers, deformed, ugly, nsfw";

export class LocalSDAdapter extends ImageAdapter {
  async generate(spec: ImageGenerationSpec): Promise<ImageResult> {
    try {
      this.validateSpec(spec);

      // Build comic-specific prompt
      const comicPrompt = this.buildComicPrompt(spec);
      
      const sdSpec: ImageSpec = {
        prompt: comicPrompt,
        negativePrompt: NEGATIVE_PROMPT,
        width: DEFAULT_WIDTH,
        height: DEFAULT_HEIGHT,
        steps: DEFAULT_STEPS,
        cfgScale: DEFAULT_CFG,
        sampler: DEFAULT_SAMPLER,
        seed: spec.seed ?? -1,
        model: process.env.LOCAL_SD_MODEL
      };

      const result = await this.generateWithSD(sdSpec);
      
      return {
        dataUrl: result.imageBase64,
        seed: result.seed,
        promptUsed: result.promptUsed
      };
    } catch (error) {
      console.error('LocalSDAdapter error:', error);
      return {
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }

  private buildComicPrompt(spec: ImageGenerationSpec): string {
    // Start with the comic style base
    let prompt = COMIC_STYLE_PROMPT;
    
    // Add the scene description
    prompt += `. Scene: ${spec.prompt}`;
    
    // Add characters with detailed descriptions
    if (spec.characters && spec.characters.length > 0) {
      const characterDescs = spec.characters.map(char => {
        const desc = [char.name];
        if (char.appearance?.age) desc.push(char.appearance.age);
        if (char.appearance?.gender) desc.push(char.appearance.gender);
        if (char.appearance?.hair) desc.push(`with ${char.appearance.hair}`);
        if (char.appearance?.outfit) desc.push(`wearing ${char.appearance.outfit}`);
        if (char.appearance?.uniqueItem) desc.push(`holding ${char.appearance.uniqueItem}`);
        return desc.join(' ');
      });
      prompt += `. Characters: ${characterDescs.join(' and ')}`;
    }
    
    // Add setting
    if (spec.setting) {
      prompt += `. Setting: ${spec.setting}`;
    }
    
    // Add mood
    if (spec.mood && spec.mood !== 'neutral') {
      prompt += `. Mood: ${spec.mood} atmosphere`;
    }
    
    // Add camera angle
    if (spec.cameraAngle) {
      prompt += `. Camera: ${spec.cameraAngle}`;
    }
    
    // Add style specification
    prompt += `. Art style: ${spec.style}`;
    
    return prompt;
  }

  private async generateWithSD(spec: ImageSpec): Promise<{ imageBase64: string; seed?: number; promptUsed: string }> {
    const body = {
      prompt: spec.prompt,
      negative_prompt: spec.negativePrompt,
      width: spec.width,
      height: spec.height,
      steps: spec.steps,
      cfg_scale: spec.cfgScale,
      sampler_name: spec.sampler,
      seed: spec.seed,
      enable_hr: false,
      override_settings: spec.model
        ? { sd_model_checkpoint: spec.model }
        : undefined,
    };

    console.log('Sending request to Stable Diffusion WebUI:', {
      url: `${BASE_URL}/sdapi/v1/txt2img`,
      prompt: spec.prompt.substring(0, 100) + '...',
      model: spec.model
    });

    const res = await fetch(`${BASE_URL}/sdapi/v1/txt2img`, {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error('Stable Diffusion API error:', {
        status: res.status,
        statusText: res.statusText,
        error: errorText
      });
      throw new Error(`Local SD error ${res.status}: ${errorText}`);
    }

    const data = await res.json();
    
    if (!data.images || !data.images[0]) {
      throw new Error('No image data received from Stable Diffusion WebUI');
    }

    const imageBase64 = `data:image/png;base64,${data.images[0]}`;

    let seed: number | undefined;
    try {
      const info = JSON.parse(data.info || "{}");
      seed = info.seed ?? undefined;
    } catch (e) {
      console.warn('Could not parse SD info for seed:', e);
    }

    return { 
      imageBase64, 
      seed, 
      promptUsed: spec.prompt 
    };
  }

  /**
   * Test connection to Stable Diffusion WebUI
   */
  async testConnection(): Promise<boolean> {
    try {
      const res = await fetch(`${BASE_URL}/sdapi/v1/models`, {
        method: "GET",
        headers: { "Accept": "application/json" }
      });
      return res.ok;
    } catch (error) {
      console.error('Failed to connect to Stable Diffusion WebUI:', error);
      return false;
    }
  }

  /**
   * Get available models from Stable Diffusion WebUI
   */
  async getAvailableModels(): Promise<string[]> {
    try {
      const res = await fetch(`${BASE_URL}/sdapi/v1/sd-models`, {
        method: "GET",
        headers: { "Accept": "application/json" }
      });
      
      if (!res.ok) return [];
      
      const models = await res.json();
      return models.map((model: any) => model.model_name || model.title);
    } catch (error) {
      console.error('Failed to get models from Stable Diffusion WebUI:', error);
      return [];
    }
  }
}
