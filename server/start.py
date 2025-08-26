#!/usr/bin/env python3
"""
StoryToon FastAPI Backend Startup Script
"""
import subprocess
import sys
import os

def check_dependencies():
    """Check if required dependencies are installed"""
    try:
        import torch
        import diffusers
        import fastapi
        print("✓ All dependencies are installed")
        return True
    except ImportError as e:
        print(f"✗ Missing dependency: {e}")
        print("Please run: pip install -r requirements.txt")
        return False

def check_gpu():
    """Check GPU availability"""
    try:
        import torch
        if torch.cuda.is_available():
            gpu_name = torch.cuda.get_device_name(0)
            print(f"✓ GPU available: {gpu_name}")
        else:
            print("⚠ No GPU detected - will use CPU (slower)")
    except:
        print("⚠ Could not check GPU status")

def main():
    print("🚀 Starting StoryToon FastAPI Backend")
    print("=" * 50)
    
    # Check dependencies
    if not check_dependencies():
        sys.exit(1)
    
    # Check GPU
    check_gpu()
    
    # Set environment variables
    os.environ.setdefault("MODEL_ID", "stabilityai/stable-diffusion-xl-base-1.0")
    os.environ.setdefault("OUTPUT_DIR", "outputs")
    
    print(f"📁 Output directory: {os.environ['OUTPUT_DIR']}")
    print(f"🤖 Model: {os.environ['MODEL_ID']}")
    print("🌐 Starting server at http://localhost:8000")
    print("=" * 50)
    
    # Start the server
    try:
        subprocess.run([
            sys.executable, "-m", "uvicorn",
            "main:app",
            "--host", "0.0.0.0",
            "--port", "8000",
            "--reload"
        ], check=True)
    except KeyboardInterrupt:
        print("\n👋 Server stopped")
    except subprocess.CalledProcessError as e:
        print(f"❌ Server failed to start: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()
