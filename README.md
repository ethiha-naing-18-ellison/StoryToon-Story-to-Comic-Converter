# StoryToon - Story to Comic Converter

Transform your written stories into beautiful illustrated comic panels with AI-powered scene generation, consistent characters, and professional speech balloons.

## 🎯 Features

- **Smart Story Parsing**: AI automatically breaks your story into scenes and identifies characters and dialogue
- **Consistent Characters**: Maintain character appearance across all panels with AI-powered consistency
- **Professional Export**: Export high-quality comic pages as PNG or PDF with custom layouts
- **Dark Theme UI**: Beautiful, modern interface optimized for creators
- **No Signup Required**: Start creating immediately with the mock adapter

## 🚀 Quick Start

1. **Clone and Install**
   ```bash
   git clone <repository-url>
   cd StoryToon-Story-to-Comic-Converter
   npm install
   ```

2. **Set Up Environment**
   ```bash
   cp env.local.sample .env.local
   ```
   
   For demo purposes, keep `IMAGE_PROVIDER=mock` (no API keys needed)

3. **Start Development Server**
   ```bash
   npm run dev
   ```
   
   Open [http://localhost:3000](http://localhost:3000)

## 🎮 Demo Story

Try the built-in demo story "The Broken Clock":

```
Mina stared at the silent clock above the shop door. "It stopped again," she sighed.
Old Kumar wiped his hands. "Maybe it wants a day off."
A bus grumbled outside; evening light spilled onto copper gears.
Mina lifted a tiny spring. "One last try," she said, hopeful.
The clock clicked—then chimed. Mina grinned. "Back to work."
```

Expected: ~4 panels with Mina and Kumar characters, dialogue balloons, and scene transitions.

## 🛠️ Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, TailwindCSS, shadcn/ui
- **Animation**: Framer Motion
- **State**: Zustand for project management
- **Canvas**: Fabric.js (for comic composition) 
- **Export**: html2canvas (PNG), pdf-lib (PDF)
- **NLP**: JavaScript heuristics for scene/character extraction

## 🔧 Development Status

### ✅ CORE FUNCTIONALITY COMPLETE! 🎉
- [x] **Step 1** - Next.js 14 project with dark theme
- [x] **Step 2** - TypeScript types and Zustand store
- [x] **Step 3** - NLP pipeline for story parsing
- [x] **Step 4** - Panel planning and prompt building  
- [x] **Step 5** - Image generation with Mock adapter
- [x] **Step 6** - Full workspace UI with panels

### 🚧 Advanced Features (Steps 7-9)
- [ ] Balloon and SFX editing with Fabric.js
- [x] PNG/PDF export functionality
- [ ] Additional image providers (OpenAI, Stability, Flux)

### 🎮 **YOU CAN NOW GENERATE COMICS!**
1. Visit `http://localhost:3000/workspace`
2. Click "Load Demo" to try the sample story
3. Click "Create Project" → "Parse Story" → "Generate Images"
4. See your story transformed into comic panels! 🚀

## 🔑 Environment Variables

```bash
# Image Generation Provider
IMAGE_PROVIDER=mock  # Options: mock, local, openai, stability, flux

# Local Stable Diffusion (for IMAGE_PROVIDER=local)
LOCAL_SD_BASE_URL=http://127.0.0.1:7860
LOCAL_SD_MODEL=anything-v5-pruned.safetensors

# API Keys (only needed if not using mock/local)
OPENAI_API_KEY=your_openai_key
STABILITY_API_KEY=your_stability_key
FLUX_API_KEY=your_flux_key
```

## 🎨 Image Providers

1. **Mock Adapter** (Default)
   - No API keys required
   - Generates placeholder SVGs with text labels
   - Perfect for development and testing

2. **Local Stable Diffusion** ✨ NEW!
   - AUTOMATIC1111 WebUI integration
   - High-quality comic/manga generation
   - No API costs - runs locally
   - [Setup Guide](./STABLE_DIFFUSION_SETUP.md)

3. **OpenAI DALL-E** (Coming Soon)
   - High-quality AI-generated images
   - Requires OpenAI API key

4. **Stability AI** (Coming Soon)
   - Stable Diffusion models
   - Requires Stability API key

5. **Flux** (Coming Soon)
   - Fast, high-quality generation
   - Requires Flux API key

## 📁 Project Structure

```
/app
  /(marketing)     # Landing page
  /workspace       # Main comic workspace
  /api            # API routes
/components
  /ui             # shadcn/ui components
  Hero.tsx        # Landing hero section
  Footer.tsx      # Site footer
/lib              # Utilities and core logic
  /nlp            # Story parsing
  /adapters       # Image generation
  /canvas         # Comic composition
  /export         # PDF/PNG export
/state            # Zustand stores
```

## 🧪 Testing

```bash
npm test          # Run tests
npm run test:watch  # Watch mode
```

## 🚀 Build & Deploy

```bash
npm run build     # Production build
npm start         # Start production server
```

## 📝 Roadmap

- [ ] Advanced NLP with character consistency tracking
- [ ] Custom panel layouts and arrangements
- [ ] Animation export (GIF/MP4)
- [ ] Collaborative editing
- [ ] Comic style presets
- [ ] Multi-language support

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 💬 Support

- [Documentation](#docs) (Coming Soon)
- [API Reference](#api) (Coming Soon)
- [GitHub Issues](https://github.com/your-username/storytoon/issues)
- Email: hello@storytoon.app

---

Made with ❤️ for storytellers
