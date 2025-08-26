# 🎨 StoryToon: How to Generate REAL Images

You have **THREE options** for generating real AI images in StoryToon:

## 🔵 Option 1: Mock Images (Current - Default)
**Status**: ✅ Currently Running  
**What**: Blue placeholder SVG images with text labels  
**Setup**: None required  
**Use Case**: Testing, development, demo  

```env
IMAGE_PROVIDER=mock
```

## 🟢 Option 2: Local Stable Diffusion (Recommended)
**Status**: ✅ Already Implemented  
**What**: AUTOMATIC1111 WebUI integration  
**Setup**: ~30 minutes one-time setup  
**Use Case**: High-quality comics, full control, no API costs  

### Quick Setup:
1. ```bash
   cp env.local.sample .env.local
   # Edit: IMAGE_PROVIDER=local
   ```
2. Download AUTOMATIC1111 WebUI
3. Download comic model (Anything V5, Comic Diffusion)
4. Start WebUI with `--api` flag
5. ✨ Generate real comics!

**📚 Full Guide**: [STABLE_DIFFUSION_SETUP.md](./STABLE_DIFFUSION_SETUP.md)

## 🟡 Option 3: FastAPI + SDXL (Advanced)
**Status**: ✅ Just Implemented  
**What**: Custom Python backend with diffusers + SDXL  
**Setup**: ~1 hour, requires Python knowledge  
**Use Case**: Maximum customization, latest models  

### Quick Setup:
1. ```bash
   cd server
   pip install -r requirements.txt
   python start.py
   ```
2. ```bash
   # In .env.local:
   IMAGE_PROVIDER=fastapi
   NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
   ```
3. ✨ Generate real comics with SDXL!

**📚 Full Guide**: [FASTAPI_SETUP.md](./FASTAPI_SETUP.md)

## 🤔 Which Option Should I Choose?

### For Quick Testing:
→ **Keep Mock Images** (`IMAGE_PROVIDER=mock`)

### For Best Results with Least Setup:
→ **Use Local Stable Diffusion** (`IMAGE_PROVIDER=local`)
- Works with existing AUTOMATIC1111 setup
- Huge model ecosystem
- Web UI for tweaking
- Most documentation/community

### For Maximum Control:
→ **Use FastAPI Backend** (`IMAGE_PROVIDER=fastapi`)
- Latest SDXL models
- Custom prompt engineering
- Python-based customization
- Direct diffusers integration

## ⚡ Quick Switch Between Modes

Just edit your `.env.local` file:

```env
# For mock images (blue placeholders)
IMAGE_PROVIDER=mock

# For AUTOMATIC1111 WebUI
IMAGE_PROVIDER=local
LOCAL_SD_BASE_URL=http://127.0.0.1:7860

# For FastAPI + SDXL
IMAGE_PROVIDER=fastapi
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

Then restart with `npm run dev`

## 🎯 Current Status Check

Visit your workspace and look at the **provider status indicator** in the top-right:

- 🔵 **mock** - Placeholder images
- 🟢 **local** - AUTOMATIC1111 WebUI (needs setup)
- 🟡 **fastapi** - FastAPI backend (needs setup)

Click it to see detailed status and test connections!

## 🚀 Getting Started Right Now

### Want Real Images in 2 Minutes?
→ Try the **FastAPI Quick Start**:
```bash
# Terminal 1 - Start Backend
cd server && pip install fastapi uvicorn torch diffusers && python start.py

# Terminal 2 - Configure Frontend  
echo "IMAGE_PROVIDER=fastapi" > .env.local
echo "NEXT_PUBLIC_API_BASE_URL=http://localhost:8000" >> .env.local
npm run dev
```

### Want Real Images in 30 Minutes?
→ Follow the **[Stable Diffusion Setup Guide](STABLE_DIFFUSION_SETUP.md)**

### Happy with Testing for Now?
→ Keep using mock images - they show the full workflow!

---

**🎨 Either way, you can create amazing comics with StoryToon!**
