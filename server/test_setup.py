#!/usr/bin/env python3
"""
Test script to verify StoryToon FastAPI setup
"""
import sys

def test_imports():
    """Test if all required packages can be imported"""
    print("🔍 Testing package imports...")
    
    try:
        import torch
        print(f"✓ PyTorch {torch.__version__}")
        print(f"  CUDA available: {torch.cuda.is_available()}")
        if torch.cuda.is_available():
            print(f"  GPU: {torch.cuda.get_device_name(0)}")
    except ImportError as e:
        print(f"✗ PyTorch: {e}")
        return False
    
    try:
        import diffusers
        print(f"✓ Diffusers {diffusers.__version__}")
    except ImportError as e:
        print(f"✗ Diffusers: {e}")
        return False
    
    try:
        import fastapi
        print(f"✓ FastAPI {fastapi.__version__}")
    except ImportError as e:
        print(f"✗ FastAPI: {e}")
        return False
    
    try:
        import uvicorn
        print(f"✓ Uvicorn")
    except ImportError as e:
        print(f"✗ Uvicorn: {e}")
        return False
    
    try:
        import PIL
        print(f"✓ Pillow {PIL.__version__}")
    except ImportError as e:
        print(f"✗ Pillow: {e}")
        return False
    
    return True

def test_model_loading():
    """Test if we can load the SDXL model"""
    print("\n🤖 Testing model loading...")
    
    try:
        from diffusers import StableDiffusionXLPipeline
        import torch
        
        print("📥 Loading SDXL model (this may take a while on first run)...")
        
        # Use a smaller model for testing
        model_id = "stabilityai/stable-diffusion-xl-base-1.0"
        device = "cuda" if torch.cuda.is_available() else "cpu"
        dtype = torch.float16 if device == "cuda" else torch.float32
        
        # This will download the model if not cached
        pipe = StableDiffusionXLPipeline.from_pretrained(
            model_id,
            torch_dtype=dtype,
            use_safetensors=True,
            variant="fp16" if device == "cuda" else None
        )
        
        print(f"✓ Model loaded successfully on {device}")
        print(f"  Model: {model_id}")
        
        # Clean up
        del pipe
        if torch.cuda.is_available():
            torch.cuda.empty_cache()
        
        return True
        
    except Exception as e:
        print(f"✗ Model loading failed: {e}")
        print("💡 This might be due to:")
        print("   - Internet connection (for downloading)")
        print("   - Insufficient disk space (model is ~6GB)")
        print("   - GPU memory issues")
        return False

def test_fastapi():
    """Test if FastAPI app can be created"""
    print("\n🌐 Testing FastAPI app...")
    
    try:
        from main import app
        print("✓ FastAPI app created successfully")
        return True
    except Exception as e:
        print(f"✗ FastAPI app creation failed: {e}")
        return False

def main():
    print("🚀 StoryToon FastAPI Setup Test")
    print("=" * 50)
    
    # Test imports
    if not test_imports():
        print("\n❌ Import test failed. Please install missing packages.")
        sys.exit(1)
    
    # Test FastAPI app
    if not test_fastapi():
        print("\n❌ FastAPI test failed.")
        sys.exit(1)
    
    # Test model loading (optional, as it's slow)
    print(f"\n🤔 Test model loading? (This will download ~6GB on first run)")
    response = input("Type 'y' to test model loading, or any other key to skip: ")
    
    if response.lower() == 'y':
        if not test_model_loading():
            print("\n⚠ Model loading test failed, but other tests passed.")
            print("💡 You can still start the server - it will download the model when needed.")
    else:
        print("⏭ Skipping model loading test")
    
    print("\n✅ Setup test completed!")
    print("🎉 Your FastAPI backend is ready to use!")
    print("\n📝 Next steps:")
    print("1. Start the server: python start.py")
    print("2. Configure frontend: IMAGE_PROVIDER=fastapi in .env.local")
    print("3. Generate comics!")

if __name__ == "__main__":
    main()
