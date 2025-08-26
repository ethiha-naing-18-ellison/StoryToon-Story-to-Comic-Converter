import os
import uuid
import time
from typing import Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from diffusers import StableDiffusionXLPipeline, DPMSolverMultistepScheduler
import torch
from PIL import Image

# ---------- Config ----------
MODEL_ID = os.getenv("MODEL_ID", "stabilityai/stable-diffusion-xl-base-1.0")
OUTPUT_DIR = os.getenv("OUTPUT_DIR", "outputs")
os.makedirs(OUTPUT_DIR, exist_ok=True)

app = FastAPI(title="StoryToon Comic Generator", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------- Global pipeline (lazy loading) ----------
pipe = None

def get_pipe():
    global pipe
    if pipe is None:
        print(f"Loading model: {MODEL_ID}")
        device = "cuda" if torch.cuda.is_available() else "cpu"
        dtype = torch.float16 if device == "cuda" else torch.float32
        
        pipe = StableDiffusionXLPipeline.from_pretrained(
            MODEL_ID,
            torch_dtype=dtype,
            use_safetensors=True,
            variant="fp16" if device == "cuda" else None
        )
        
        # Optimize pipeline
        if device == "cuda":
            pipe = pipe.to(device)
            pipe.enable_model_cpu_offload()
            
            # Try to enable xformers if available
            try:
                pipe.enable_xformers_memory_efficient_attention()
                print("✓ xformers memory optimization enabled")
            except Exception as e:
                print(f"⚠ xformers not available: {e}")
        else:
            pipe = pipe.to("cpu")
            print("Using CPU mode (no GPU optimizations)")
            
        # Use faster scheduler
        pipe.scheduler = DPMSolverMultistepScheduler.from_config(pipe.scheduler.config)
        print(f"Model loaded on {device}")
    
    return pipe

class GenerateRequest(BaseModel):
    prompt: str
    negative_prompt: Optional[str] = "lowres, bad anatomy, bad hands, text, error, missing fingers, extra digit, fewer digits, cropped, worst quality, low quality, normal quality, jpeg artifacts, signature, watermark, username, blurry"
    seed: Optional[int] = None
    steps: Optional[int] = 25
    guidance: Optional[float] = 7.5
    width: Optional[int] = 832
    height: Optional[int] = 1216
    panel_id: Optional[str] = None

class GenerateResponse(BaseModel):
    imageUrl: str
    seed: Optional[int]
    time_ms: int
    meta: dict

@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "torch_cuda_available": torch.cuda.is_available(),
        "model": MODEL_ID,
        "device": "cuda" if torch.cuda.is_available() else "cpu"
    }

@app.post("/generate", response_model=GenerateResponse)
def generate_image(req: GenerateRequest):
    try:
        t0 = time.time()
        
        # Get the pipeline
        pipeline = get_pipe()
        
        # Set up generator for reproducibility
        generator = None
        if req.seed is not None:
            device = "cuda" if torch.cuda.is_available() else "cpu"
            generator = torch.Generator(device=device).manual_seed(int(req.seed))
        
        # Enhance prompt for comic generation
        enhanced_prompt = enhance_comic_prompt(req.prompt)
        
        print(f"Generating image with prompt: {enhanced_prompt[:100]}...")
        
        # Generate image
        result = pipeline(
            prompt=enhanced_prompt,
            negative_prompt=req.negative_prompt,
            num_inference_steps=req.steps,
            guidance_scale=req.guidance,
            width=req.width,
            height=req.height,
            generator=generator
        )
        
        image = result.images[0]
        
        # Save image
        file_id = req.panel_id or str(uuid.uuid4())
        filename = f"{file_id}.png"
        out_path = os.path.join(OUTPUT_DIR, filename)
        image.save(out_path, format="PNG")
        
        generation_time = int((time.time() - t0) * 1000)
        
        return GenerateResponse(
            imageUrl=f"/static/{filename}",
            seed=req.seed,
            time_ms=generation_time,
            meta={
                "steps": req.steps,
                "guidance": req.guidance,
                "width": req.width,
                "height": req.height,
                "model": MODEL_ID,
                "enhanced_prompt": enhanced_prompt
            }
        )
        
    except Exception as e:
        print(f"Generation error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Generation failed: {str(e)}")

def enhance_comic_prompt(base_prompt: str) -> str:
    """Enhance the prompt for better comic generation"""
    comic_styles = [
        "comic book panel",
        "cel-shaded",
        "bold outlines",
        "vibrant colors",
        "dynamic composition",
        "clean line art",
        "professional comic illustration"
    ]
    
    enhanced = f"{base_prompt}, {', '.join(comic_styles)}"
    return enhanced

@app.get("/models")
def list_models():
    """List available models (for future expansion)"""
    return {
        "current": MODEL_ID,
        "available": [MODEL_ID]  # Can be expanded later
    }

# Mount static files
app.mount("/static", StaticFiles(directory=OUTPUT_DIR), name="static")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)
