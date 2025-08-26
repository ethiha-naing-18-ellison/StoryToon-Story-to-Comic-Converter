# 🔧 StoryToon Troubleshooting Guide

## 🚨 Common Issues & Solutions

### 1. **Pydantic Version Conflict** (FIXED)

**Error**: `pydantic-settings 2.10.1 requires pydantic>=2.7.0, but you have pydantic 2.5.0`

**Solution**:
```bash
cd server
pip install --upgrade pydantic pydantic-settings
```

### 2. **PowerShell && Operator Error**

**Error**: `The token '&&' is not a valid statement separator`

**Solution**: Use separate commands in PowerShell:
```powershell
cd server
pip install -r requirements.txt
```

### 3. **Dependencies Installation Issues**

**If you get any package conflicts**:

```bash
# Option A: Use minimal requirements
cd server
pip install -r requirements-minimal.txt

# Option B: Force reinstall
pip uninstall fastapi uvicorn torch diffusers -y
pip install fastapi uvicorn torch diffusers Pillow python-multipart
```

### 4. **Model Download Issues**

**Problem**: SDXL model fails to download (6-7GB)

**Solutions**:
```bash
# Test with smaller model first
# Edit server/main.py, change MODEL_ID to:
MODEL_ID = "runwayml/stable-diffusion-v1-5"  # Smaller, faster

# Or pre-download manually:
python -c "from diffusers import StableDiffusionXLPipeline; StableDiffusionXLPipeline.from_pretrained('stabilityai/stable-diffusion-xl-base-1.0')"
```

### 5. **GPU Memory Issues**

**Error**: CUDA out of memory

**Solutions**:
```python
# In server/main.py, add these optimizations:
pipe.enable_model_cpu_offload()
pipe.enable_sequential_cpu_offload()

# Or reduce image size in FastAPIAdapter.ts:
width: 512,
height: 768,
```

### 6. **CPU-Only Mode**

**If no GPU available**:
```bash
# Set environment variable
set FORCE_CPU=1
python start.py
```

The server will be slower but functional.

### 7. **Port Already in Use**

**Error**: Port 8000 already in use

**Solution**:
```bash
# Check what's using port 8000
netstat -ano | findstr :8000

# Use different port
uvicorn main:app --port 8001

# Update frontend .env.local:
NEXT_PUBLIC_API_BASE_URL=http://localhost:8001
```

### 8. **Frontend Connection Issues**

**Problem**: Frontend can't connect to backend

**Check**:
1. Backend is running: [http://localhost:8000/health](http://localhost:8000/health)
2. CORS is configured (already done in main.py)
3. Environment variables:
   ```env
   IMAGE_PROVIDER=fastapi
   NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
   ```

## 🧪 Quick Tests

### Test Backend Health:
```bash
curl http://localhost:8000/health
# Should return: {"status": "ok", ...}
```

### Test Image Generation:
```bash
curl -X POST http://localhost:8000/generate \
  -H "Content-Type: application/json" \
  -d '{"prompt":"simple test", "steps":10}'
```

### Test Setup Script:
```bash
cd server
python test_setup.py
```

## 🔄 Reset Everything

**If nothing works, fresh start**:

```bash
# 1. Remove server directory
rm -rf server

# 2. Recreate with minimal setup
mkdir server && cd server

# 3. Create simple requirements.txt:
echo "fastapi
uvicorn
torch
diffusers
Pillow" > requirements.txt

# 4. Install
pip install -r requirements.txt

# 5. Copy main.py from the original implementation
```

## 🆘 Still Having Issues?

1. **Check Python version**: `python --version` (needs 3.8+)
2. **Check pip version**: `pip --version`
3. **Check disk space**: Model needs ~6GB free
4. **Check internet**: Model downloads from Hugging Face
5. **Try CPU mode**: Add `FORCE_CPU=1` environment variable

## ✅ Success Indicators

You know it's working when:
- ✅ `python test_setup.py` passes all tests
- ✅ `python start.py` shows server running
- ✅ `curl http://localhost:8000/health` returns OK
- ✅ Frontend shows "fastapi" provider with green checkmark
- ✅ Generated images appear in `server/outputs/`

## 🚀 Alternative: Use Existing Local SD

If FastAPI setup is too complex, use the existing Local Stable Diffusion option:

1. **Follow**: [STABLE_DIFFUSION_SETUP.md](./STABLE_DIFFUSION_SETUP.md)
2. **Set**: `IMAGE_PROVIDER=local` in `.env.local`
3. **Start**: AUTOMATIC1111 WebUI with `--api` flag

Both options give you real AI images! 🎨
