# StoryToon FastAPI + SDXL Setup Guide

This guide shows you how to set up StoryToon with a FastAPI backend using Diffusers and SDXL for real AI image generation (no API keys required).

## 🚀 Quick Start

### Option 1: Use Existing Local Stable Diffusion (Recommended)
If you just want real images quickly, use the existing integration:
1. Follow [STABLE_DIFFUSION_SETUP.md](./STABLE_DIFFUSION_SETUP.md)
2. Set `IMAGE_PROVIDER=local` in `.env.local`
3. Start AUTOMATIC1111 WebUI with `--api` flag

### Option 2: FastAPI Backend (This Guide)
For a custom Python backend with diffusers:

## 🔧 Prerequisites

- Python 3.8+ installed
- Node.js 18+ installed
- GPU with 8GB+ VRAM recommended (can work on CPU)
- 15GB+ free disk space (for model downloads)

## 📦 Backend Setup

### 1. Install Python Dependencies

```bash
cd server
pip install -r requirements.txt
```

**Note**: First installation will download ~6-7GB of SDXL model files.

### 2. Test Backend Installation

```bash
# Quick health check
python -c "import torch; print('CUDA:', torch.cuda.is_available())"

# Start the server
python start.py
```

The server will start at [http://localhost:8000](http://localhost:8000)

### 3. Test Image Generation

```bash
# Test health endpoint
curl http://localhost:8000/health

# Test image generation
curl -X POST http://localhost:8000/generate \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "comic panel, superhero flying through city, dynamic angle",
    "steps": 20,
    "guidance": 7.5
  }'
```

## 🎯 Frontend Setup

### 1. Configure Environment

Copy and edit environment file:
```bash
cp env.local.sample .env.local
```

Edit `.env.local`:
```env
# Use FastAPI backend
IMAGE_PROVIDER=fastapi

# FastAPI backend URL
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

### 2. Start Frontend

```bash
npm run dev
```

Visit [http://localhost:3000/workspace](http://localhost:3000/workspace)

## 🎨 Usage

1. **Create Story**: Paste your story and click "Create Project"
2. **Parse Story**: Click "Parse Story" to break into panels  
3. **Generate Images**: Click "Generate Images" - now uses SDXL!
4. **Export Comics**: Export as PNG, PDF, or JSON

## ⚙️ Configuration

### Model Selection

Edit `server/main.py` to change the model:
```python
MODEL_ID = "stabilityai/stable-diffusion-xl-base-1.0"  # Default
# MODEL_ID = "runwayml/stable-diffusion-v1-5"         # Faster, lower quality
# MODEL_ID = "prompthero/openjourney"                 # Art style
```

### Generation Parameters

Adjust in `lib/adapters/image/FastAPIAdapter.ts`:
```typescript
const payload = {
  prompt: comicPrompt,
  steps: 25,        // Higher = better quality, slower
  guidance: 7.5,    // Higher = follows prompt more strictly
  width: 832,       // Image dimensions
  height: 1216,
}
```

### Performance Tuning

#### For 4GB GPU:
```python
# In server/main.py, modify get_pipe():
pipe.enable_model_cpu_offload()
pipe.enable_sequential_cpu_offload()
```

#### For 8GB+ GPU:
```python
# In server/main.py:
pipe.enable_xformers_memory_efficient_attention()
pipe.unet.to(memory_format=torch.channels_last)
```

#### For CPU Only:
Set environment variable:
```bash
export FORCE_CPU=1
```

## 🔍 Troubleshooting

### Backend Issues

**Model Download Fails**:
```bash
# Pre-download models
python -c "from diffusers import StableDiffusionXLPipeline; StableDiffusionXLPipeline.from_pretrained('stabilityai/stable-diffusion-xl-base-1.0')"
```

**CUDA Out of Memory**:
- Reduce image size: `width: 512, height: 768`
- Enable CPU offloading in `server/main.py`
- Close other GPU applications

**Server Won't Start**:
```bash
# Check port availability
lsof -i :8000

# Install missing dependencies
pip install --upgrade torch torchvision diffusers
```

### Frontend Issues

**Image Not Loading**:
- Check browser Network tab for 404/500 errors
- Verify `NEXT_PUBLIC_API_BASE_URL` in `.env.local`
- Ensure both frontend and backend are running

**CORS Errors**:
- Backend already includes CORS middleware
- Check that frontend uses correct backend URL

### Generation Quality Issues

**Poor Image Quality**:
- Increase steps: `steps: 30-50`
- Adjust guidance: `guidance: 8-12`
- Improve prompt engineering (see prompts in `FastAPIAdapter.ts`)

**Images Don't Match Prompt**:
- Lower guidance scale: `guidance: 5-7`
- Add more specific details to prompts
- Use negative prompts to exclude unwanted elements

## 📊 Performance Comparison

| Setup | Speed | Quality | Setup Complexity | GPU Memory |
|-------|--------|---------|------------------|------------|
| Mock | Instant | Low | None | 0GB |
| AUTOMATIC1111 | Medium | High | Medium | 4-8GB |
| FastAPI + SDXL | Fast | Very High | High | 6-12GB |

## 🔄 Running Both Services

### Terminal 1 - FastAPI Backend:
```bash
cd server
python start.py
```

### Terminal 2 - Next.js Frontend:
```bash
npm run dev
```

### Switching Providers:
Edit `.env.local`:
- `IMAGE_PROVIDER=mock` - Placeholder images
- `IMAGE_PROVIDER=local` - AUTOMATIC1111 WebUI  
- `IMAGE_PROVIDER=fastapi` - FastAPI + SDXL

## 🎯 Production Deployment

### Docker Setup (Optional):

```dockerfile
# server/Dockerfile
FROM python:3.9-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
EXPOSE 8000
CMD ["python", "start.py"]
```

```bash
# Build and run
docker build -t storytoon-backend server/
docker run -p 8000:8000 storytoon-backend
```

## ✅ Success Indicators

You'll know it's working when:
- ✅ Backend health check returns `{"status": "ok"}`
- ✅ Frontend provider status shows "fastapi" with green checkmark
- ✅ Generated panels show real SDXL artwork
- ✅ Images save to `server/outputs/` directory
- ✅ Export functions work with generated content

## 🆘 Getting Help

1. Check backend logs in terminal
2. Check browser console for frontend errors
3. Verify both services are running on correct ports
4. Test backend independently with curl commands

Happy comic creating with SDXL! 🎨🚀
