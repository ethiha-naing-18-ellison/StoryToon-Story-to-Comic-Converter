'use client'

import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'
import { Project, Character, Panel, Scene, Dialogue } from '@/types'

interface ProjectState {
  // Current project
  currentProject: Project | null
  
  // Loading states
  isParsingStory: boolean
  isGeneratingPanels: boolean
  isGeneratingImage: boolean
  
  // UI states
  selectedPanelId: string | null
  selectedCharacterId: string | null
  
  // Actions
  createProject: (title: string, author: string, storyText: string) => void
  setCurrentProject: (project: Project | null) => void
  updateProject: (updates: Partial<Project>) => void
  
  // Story parsing
  setStoryText: (text: string) => void
  parseStory: () => Promise<void>
  
  // Characters
  addCharacter: (character: Omit<Character, 'id'>) => void
  updateCharacter: (id: string, updates: Partial<Character>) => void
  removeCharacter: (id: string) => void
  
  // Panels
  addPanel: (panel: Omit<Panel, 'id'>) => void
  updatePanel: (id: string, updates: Partial<Panel>) => void
  removePanel: (id: string) => void
  selectPanel: (id: string | null) => void
  
  // Dialogues
  addDialogue: (panelId: string, dialogue: Omit<Dialogue, 'id'>) => void
  updateDialogue: (panelId: string, dialogueId: string, updates: Partial<Dialogue>) => void
  removeDialogue: (panelId: string, dialogueId: string) => void
  
  // Image generation
  generatePanelImage: (panelId: string) => Promise<void>
  generateAllImages: () => Promise<void>
  
  // Export
  exportProject: () => void
  exportPanelsAsPNG: () => Promise<void>
  exportComicAsPDF: (options?: any) => Promise<void>
  loadProject: (project: Project) => void
  
  // Project management
  clearParsedData: () => void
  
  // Reset
  resetProject: () => void
}

const generateId = () => Math.random().toString(36).substr(2, 9)

export const useProjectStore = create<ProjectState>()(
  devtools(
    persist(
      (set, get) => ({
        // Initial state
        currentProject: null,
        isParsingStory: false,
        isGeneratingPanels: false,
        isGeneratingImage: false,
        selectedPanelId: null,
        selectedCharacterId: null,

        // Project actions
        createProject: (title, author, storyText) => {
          const project: Project = {
            id: generateId(),
            title,
            author,
            storyText,
            scenes: [],
            characters: [],
            panels: [],
            settings: {
              style: 'comic',
              layout: 'grid',
              panelsPerPage: 4,
              imageProvider: 'mock'
            },
            createdAt: new Date(),
            updatedAt: new Date()
          }
          set({ currentProject: project })
        },

        setCurrentProject: (project) => set({ currentProject: project }),

        updateProject: (updates) => {
          const { currentProject } = get()
          if (!currentProject) return
          
          set({
            currentProject: {
              ...currentProject,
              ...updates,
              updatedAt: new Date()
            }
          })
        },

        setStoryText: (text) => {
          const { currentProject } = get()
          if (!currentProject) return
          
          set({
            currentProject: {
              ...currentProject,
              storyText: text,
              updatedAt: new Date()
            }
          })
        },

        parseStory: async () => {
          const { currentProject } = get()
          if (!currentProject || !currentProject.storyText) return

          set({ isParsingStory: true })

          try {
            // Call the parsing API
            const response = await fetch('/api/parse', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ storyText: currentProject.storyText })
            })

            if (!response.ok) throw new Error('Failed to parse story')

            const { scenes, characters } = await response.json()

            // Convert scenes to panels
            const panels: Panel[] = scenes.map((scene: any, index: number) => ({
              id: generateId(),
              sceneSummary: scene.summary,
              charactersInFrame: scene.characters,
              dialogues: scene.dialogues.map((d: any) => ({
                id: generateId(),
                ...d
              })),
              cameraHint: index === 0 ? 'establishing' : 'medium shot',
              bgPrompt: scene.location || 'indoor scene'
            }))

            set({
              currentProject: {
                ...currentProject,
                scenes,
                characters: characters.map((c: any) => ({
                  id: generateId(),
                  ...c
                })),
                panels,
                updatedAt: new Date()
              }
            })
          } catch (error) {
            console.error('Error parsing story:', error)
          } finally {
            set({ isParsingStory: false })
          }
        },

        // Character management
        addCharacter: (character) => {
          const { currentProject } = get()
          if (!currentProject) return

          const newCharacter: Character = {
            id: generateId(),
            ...character
          }

          set({
            currentProject: {
              ...currentProject,
              characters: [...currentProject.characters, newCharacter],
              updatedAt: new Date()
            }
          })
        },

        updateCharacter: (id, updates) => {
          const { currentProject } = get()
          if (!currentProject) return

          set({
            currentProject: {
              ...currentProject,
              characters: currentProject.characters.map(char =>
                char.id === id ? { ...char, ...updates } : char
              ),
              updatedAt: new Date()
            }
          })
        },

        removeCharacter: (id) => {
          const { currentProject } = get()
          if (!currentProject) return

          set({
            currentProject: {
              ...currentProject,
              characters: currentProject.characters.filter(char => char.id !== id),
              updatedAt: new Date()
            }
          })
        },

        // Panel management
        addPanel: (panel) => {
          const { currentProject } = get()
          if (!currentProject) return

          const newPanel: Panel = {
            id: generateId(),
            ...panel
          }

          set({
            currentProject: {
              ...currentProject,
              panels: [...currentProject.panels, newPanel],
              updatedAt: new Date()
            }
          })
        },

        updatePanel: (id, updates) => {
          const { currentProject } = get()
          if (!currentProject) return

          set({
            currentProject: {
              ...currentProject,
              panels: currentProject.panels.map(panel =>
                panel.id === id ? { ...panel, ...updates } : panel
              ),
              updatedAt: new Date()
            }
          })
        },

        removePanel: (id) => {
          const { currentProject } = get()
          if (!currentProject) return

          set({
            currentProject: {
              ...currentProject,
              panels: currentProject.panels.filter(panel => panel.id !== id),
              updatedAt: new Date()
            },
            selectedPanelId: get().selectedPanelId === id ? null : get().selectedPanelId
          })
        },

        selectPanel: (id) => set({ selectedPanelId: id }),

        // Dialogue management
        addDialogue: (panelId, dialogue) => {
          const { currentProject } = get()
          if (!currentProject) return

          const newDialogue: Dialogue = {
            id: generateId(),
            ...dialogue
          }

          set({
            currentProject: {
              ...currentProject,
              panels: currentProject.panels.map(panel =>
                panel.id === panelId
                  ? { ...panel, dialogues: [...panel.dialogues, newDialogue] }
                  : panel
              ),
              updatedAt: new Date()
            }
          })
        },

        updateDialogue: (panelId, dialogueId, updates) => {
          const { currentProject } = get()
          if (!currentProject) return

          set({
            currentProject: {
              ...currentProject,
              panels: currentProject.panels.map(panel =>
                panel.id === panelId
                  ? {
                      ...panel,
                      dialogues: panel.dialogues.map(dialogue =>
                        dialogue.id === dialogueId ? { ...dialogue, ...updates } : dialogue
                      )
                    }
                  : panel
              ),
              updatedAt: new Date()
            }
          })
        },

        removeDialogue: (panelId, dialogueId) => {
          const { currentProject } = get()
          if (!currentProject) return

          set({
            currentProject: {
              ...currentProject,
              panels: currentProject.panels.map(panel =>
                panel.id === panelId
                  ? {
                      ...panel,
                      dialogues: panel.dialogues.filter(dialogue => dialogue.id !== dialogueId)
                    }
                  : panel
              ),
              updatedAt: new Date()
            }
          })
        },

        // Image generation
        generatePanelImage: async (panelId) => {
          const { currentProject } = get()
          if (!currentProject) return

          set({ isGeneratingImage: true })

          try {
            const panel = currentProject.panels.find(p => p.id === panelId)
            if (!panel) return

            const response = await fetch('/api/generate-image', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                panel,
                characters: currentProject.characters.filter(c => 
                  panel.charactersInFrame.includes(c.name)
                ),
                style: currentProject.settings.style,
                provider: currentProject.settings.imageProvider
              })
            })

            if (!response.ok) throw new Error('Failed to generate image')

            const { imageUrl, imageDataUrl } = await response.json()

            get().updatePanel(panelId, { 
              imageUrl, 
              imageDataUrl 
            })
          } catch (error) {
            console.error('Error generating image:', error)
          } finally {
            set({ isGeneratingImage: false })
          }
        },

        generateAllImages: async () => {
          const { currentProject } = get()
          if (!currentProject) return

          set({ isGeneratingPanels: true })

          try {
            for (const panel of currentProject.panels) {
              await get().generatePanelImage(panel.id)
            }
          } finally {
            set({ isGeneratingPanels: false })
          }
        },

        // Project management
        exportProject: () => {
          const { currentProject } = get()
          if (!currentProject) return

          const dataStr = JSON.stringify(currentProject, null, 2)
          const dataBlob = new Blob([dataStr], { type: 'application/json' })
          const url = URL.createObjectURL(dataBlob)
          
          const link = document.createElement('a')
          link.href = url
          link.download = `${currentProject.title.replace(/\s+/g, '_')}.json`
          link.click()
          
          URL.revokeObjectURL(url)
        },

        exportPanelsAsPNG: async () => {
          const { currentProject } = get()
          if (!currentProject) return

          try {
            const { exportPanelsAsPNG } = await import('@/lib/export/exportUtils')
            await exportPanelsAsPNG(currentProject)
          } catch (error) {
            console.error('Error exporting panels as PNG:', error)
            throw error
          }
        },

        exportComicAsPDF: async (options?) => {
          const { currentProject } = get()
          if (!currentProject) return

          try {
            const { exportComicAsPDF } = await import('@/lib/export/exportUtils')
            await exportComicAsPDF(currentProject, options)
          } catch (error) {
            console.error('Error exporting comic as PDF:', error)
            throw error
          }
        },

        loadProject: (project) => {
          set({ currentProject: project })
        },

        clearParsedData: () => {
          const { currentProject } = get()
          if (!currentProject) return
          
          set({
            currentProject: {
              ...currentProject,
              scenes: [],
              panels: [],
              characters: [],
              updatedAt: new Date()
            },
            selectedPanelId: null,
            selectedCharacterId: null
          })
        },

        resetProject: () => {
          set({
            currentProject: null,
            selectedPanelId: null,
            selectedCharacterId: null,
            isParsingStory: false,
            isGeneratingPanels: false,
            isGeneratingImage: false
          })
        }
      }),
      {
        name: 'storytoon-project-store',
        partialize: (state) => ({ currentProject: state.currentProject })
      }
    ),
    { name: 'ProjectStore' }
  )
)
