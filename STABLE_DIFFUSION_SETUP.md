# StoryToon + Local Stable Diffusion Setup Guide

This guide will help you set up StoryToon with local Stable Diffusion support using AUTOMATIC1111 WebUI.

## 🔹 Prerequisites

- Node.js 18+ installed
- Git installed
- Windows/Linux/Mac with sufficient RAM (8GB+ recommended)
- GPU with at least 4GB VRAM (recommended for faster generation)

## 🔹 Step 1: Clone and Setup StoryToon

```bash
# Clone the repository
git clone <YOUR_REPO_URL> storytoon
cd storytoon

# Install dependencies
npm install

# Copy environment template
cp env.local.sample .env.local
```

## 🔹 Step 2: Install AUTOMATIC1111 WebUI

```bash
# Clone AUTOMATIC1111 WebUI
git clone https://github.com/AUTOMATIC1111/stable-diffusion-webui.git
cd stable-diffusion-webui
```

### Windows Setup:
1. Run `webui-user.bat` once to install dependencies
2. Edit `webui-user.bat` and add the following line:
```batch
set COMMANDLINE_ARGS=--api --cors-allow-origins=http://localhost:3000 --xformers --medvram
```

### Linux/Mac Setup:
1. Run `./webui.sh` once to install dependencies
2. Edit `webui-user.sh` and add:
```bash
export COMMANDLINE_ARGS="--api --cors-allow-origins=http://localhost:3000 --xformers --medvram"
```

## 🔹 Step 3: Download Comic Models

Download recommended models for comic generation:

### Option A: Anything V5 (Versatile)
- Download from: [Civitai - Anything V5](https://civitai.com/models/9409/anything-or-anything-diffusion)
- File: `anything-v5-PrtRE.safetensors`
- Place in: `stable-diffusion-webui/models/Stable-diffusion/`

### Option B: Comic Diffusion (Comic Specific)
- Download from: [Hugging Face - Comic Diffusion](https://huggingface.co/ogkalu/Comic-Diffusion)
- File: `comic-diffusion.safetensors`
- Place in: `stable-diffusion-webui/models/Stable-diffusion/`

### Option C: Manga Style Models
- **Waifu Diffusion**: For anime/manga style
- **Counterfeit V3**: For detailed anime art
- **AbyssOrangeMix**: For vibrant anime colors

## 🔹 Step 4: Configure Environment

Edit your `.env.local` file:

```env
# Set to local to use Stable Diffusion
IMAGE_PROVIDER=local

# Stable Diffusion WebUI Configuration
LOCAL_SD_BASE_URL=http://127.0.0.1:7860
LOCAL_SD_MODEL=anything-v5-PrtRE.safetensors

# Generation Settings (Optional)
LOCAL_SD_STEPS=24
LOCAL_SD_CFG_SCALE=6.5
LOCAL_SD_SAMPLER=DPM++ 2M Karras
LOCAL_SD_WIDTH=768
LOCAL_SD_HEIGHT=1024

# Prompt Enhancement
COMIC_STYLE_PROMPT=cinematic comic panel, cel-shaded, bold inking, manga screentone, dynamic lighting, vibrant colors
NEGATIVE_PROMPT=low quality, worst quality, blurry, text artifact, extra fingers, deformed, ugly, nsfw
```

## 🔹 Step 5: Start Services

### Terminal 1 - Start Stable Diffusion WebUI:
```bash
cd stable-diffusion-webui
# Windows:
webui-user.bat
# Linux/Mac:
./webui.sh
```

Wait for the message: `Running on local URL: http://127.0.0.1:7860`

### Terminal 2 - Start StoryToon:
```bash
cd storytoon
npm run dev
```

## 🔹 Step 6: Test the Setup

1. Open [http://localhost:3000/workspace](http://localhost:3000/workspace)
2. Look at the provider status indicator in the top-right
3. Click on it to open the status dialog
4. Click "Test Connection" to verify Stable Diffusion is working

## 🔹 Step 7: Generate Your First Comic

1. **Paste a story** in the story input
2. **Click "Create Project"**
3. **Click "Parse Story"** to break it into panels
4. **Click "Generate Images"** - this will now use Stable Diffusion!
5. **Export as PNG/PDF** when complete

## 🔧 Troubleshooting

### Connection Issues
- **Problem**: "Cannot connect to Stable Diffusion WebUI"
- **Solution**: 
  - Ensure WebUI is running on port 7860
  - Check that `--api` flag is included in launch arguments
  - Verify CORS settings include your domain

### Model Loading Issues
- **Problem**: Model not found or generation fails
- **Solution**:
  - Check model filename matches `LOCAL_SD_MODEL` in `.env.local`
  - Ensure model is in `stable-diffusion-webui/models/Stable-diffusion/`
  - Restart WebUI after adding new models

### Memory Issues
- **Problem**: Out of memory errors
- **Solution**:
  - Add `--medvram` or `--lowvram` to launch arguments
  - Reduce image dimensions in `.env.local`
  - Close other applications to free RAM

### Slow Generation
- **Problem**: Images take too long to generate
- **Solution**:
  - Reduce `LOCAL_SD_STEPS` (try 15-20)
  - Add `--xformers` to launch arguments
  - Use smaller image dimensions (512x768)

## 📊 Performance Tips

### For GPU with 4GB VRAM:
```env
LOCAL_SD_STEPS=20
LOCAL_SD_WIDTH=512
LOCAL_SD_HEIGHT=768
```
Add to WebUI args: `--medvram --xformers`

### For GPU with 8GB+ VRAM:
```env
LOCAL_SD_STEPS=28
LOCAL_SD_WIDTH=768
LOCAL_SD_HEIGHT=1024
```
Add to WebUI args: `--xformers`

### For CPU Only:
```env
LOCAL_SD_STEPS=15
LOCAL_SD_WIDTH=512
LOCAL_SD_HEIGHT=512
```
Add to WebUI args: `--use-cpu all --skip-torch-cuda-test`

## 🎨 Style Recommendations

### Comic Book Style:
- Model: Anything V5 or Comic Diffusion
- Steps: 24-28
- CFG Scale: 6.5-7.5
- Sampler: DPM++ 2M Karras

### Manga Style:
- Model: Waifu Diffusion or Counterfeit V3
- Steps: 20-25
- CFG Scale: 6-7
- Sampler: Euler a

### Realistic Style:
- Model: Realistic Vision or DreamShaper
- Steps: 30-35
- CFG Scale: 7-8
- Sampler: DPM++ 2M Karras

## 🔄 Switching Back to Mock Mode

To switch back to the mock provider (blue placeholder images):

1. Edit `.env.local`:
```env
IMAGE_PROVIDER=mock
```

2. Restart the development server:
```bash
npm run dev
```

## 🆘 Getting Help

- Check the provider status dialog for current configuration
- Look at browser console for error messages
- Check WebUI console for generation errors
- Ensure both services are running simultaneously

## ✅ Success Indicators

You'll know everything is working when:
- ✅ Provider status shows "local" with green checkmark
- ✅ Test connection succeeds
- ✅ Generated panels show actual artwork instead of blue placeholders
- ✅ Export functions create images with generated content

Happy comic creating! 🎨📚
