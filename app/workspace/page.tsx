'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { ArrowLeft, Upload, Sparkles, Eye, Download, Loader2, CheckCircle, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useProjectStore } from '@/state/useProjectStore'
import ExportDropdown from '@/components/ExportDropdown'
import ProviderStatus from '@/components/ProviderStatus'

export default function WorkspacePage() {
  const {
    currentProject,
    isParsingStory,
    isGeneratingImage,
    selectedPanelId,
    createProject,
    setStoryText,
    parseStory,
    generatePanelImage,
    generateAllImages,
    selectPanel,
    clearParsedData
  } = useProjectStore()

  const [storyInput, setStoryInput] = useState('')

  useEffect(() => {
    if (currentProject) {
      setStoryInput(currentProject.storyText)
    } else {
      setStoryInput('')
    }
  }, [currentProject])

  const handleCreateProject = () => {
    console.log('Create Project clicked, storyInput:', storyInput, 'length:', storyInput.length, 'trimmed:', storyInput.trim().length)
    if (!storyInput.trim()) return
    createProject('My Comic Story', 'Author', storyInput)
  }

  const handleParseStory = async () => {
    if (!currentProject) return
    await parseStory()
  }

  const handleGenerateImages = async () => {
    if (!currentProject) return
    try {
      await generateAllImages()
    } catch (error) {
      console.error('Error generating images:', error)
      // You could add a toast notification here
    }
  }

  const loadDemoStory = () => {
    const demoStory = `Title: The Broken Clock
Author: A. Writer

Mina stared at the silent clock above the shop door. "It stopped again," she sighed.
Old Kumar wiped his hands. "Maybe it wants a day off."
A bus grumbled outside; evening light spilled onto copper gears.
Mina lifted a tiny spring. "One last try," she said, hopeful.
The clock clicked—then chimed. Mina grinned. "Back to work."`
    
    setStoryInput(demoStory)
    if (!currentProject) {
      createProject('The Broken Clock', 'A. Writer', demoStory)
    } else {
      setStoryText(demoStory)
    }
  }

  const handleNewStory = () => {
    setStoryInput('')
    // Reset the project to allow new story input
    useProjectStore.getState().resetProject()
  }

  const handleUpdateStory = () => {
    if (!currentProject || !storyInput.trim()) return
    setStoryText(storyInput)
    
    // Clear the old parsed data so user can parse the new story
    clearParsedData()
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" asChild>
              <Link href="/">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Link>
            </Button>
            <h1 className="text-xl font-semibold">
              {currentProject ? currentProject.title : 'StoryToon Workspace'}
            </h1>
          </div>
          
          <div className="flex items-center space-x-2">
            <ProviderStatus />
            {currentProject && (
              <>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={handleNewStory}
                >
                  New Story
                </Button>
                <ExportDropdown />
                <Button 
                  size="sm" 
                  onClick={handleGenerateImages}
                  disabled={!currentProject.panels.length || isGeneratingImage}
                >
                  {isGeneratingImage ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4 mr-2" />
                  )}
                  Generate Images
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {!currentProject ? (
            /* Story Input */
            <Card className="mb-8">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Upload className="h-5 w-5 mr-2" />
                  Your Story
                </CardTitle>
                <CardDescription>
                  Paste your story below to get started. Our AI will analyze it and create comic panels.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <textarea
                  value={storyInput}
                  onChange={(e) => setStoryInput(e.target.value)}
                  placeholder="Paste your story here..."
                  className="w-full h-64 p-4 rounded-lg border border-border bg-background resize-none focus:outline-none focus:ring-2 focus:ring-ring"
                />
                {storyInput.trim() && (
                  <div className="mt-2 text-xs text-green-500">
                    ✓ Story ready ({storyInput.trim().length} characters)
                  </div>
                )}
                <div className="flex justify-between items-center mt-4">
                  <p className="text-sm text-muted-foreground">
                    {storyInput.length} characters
                  </p>
                  <div className="flex space-x-2">
                    <Button 
                      variant="outline" 
                      onClick={() => setStoryInput('')}
                      disabled={!storyInput.trim()}
                    >
                      Clear
                    </Button>
                    <Button variant="outline" onClick={loadDemoStory}>
                      Load Demo
                    </Button>
                    <Button 
                      onClick={handleCreateProject} 
                      disabled={!storyInput.trim()}
                      className="min-w-[120px]"
                    >
                      {storyInput.trim() ? 'Create Project' : 'Paste Story First'}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            /* Project Workspace */
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Panel - Story & Controls */}
              <div className="lg:col-span-1 space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Story</CardTitle>
                    <CardDescription>
                      Your original story text
                    </CardDescription>
                    {currentProject.storyText !== storyInput && storyInput.trim() && (
                      <div className="text-xs text-amber-500 bg-amber-500/10 p-2 rounded">
                        ⚠ Story has been modified. Click "Update Story" to save changes.
                      </div>
                    )}
                  </CardHeader>
                  <CardContent>
                    <textarea
                      value={storyInput}
                      onChange={(e) => setStoryInput(e.target.value)}
                      placeholder="Paste your story here..."
                      className="w-full h-32 p-3 rounded-lg border border-border bg-background resize-none focus:outline-none focus:ring-2 focus:ring-ring text-sm"
                    />
                    <div className="flex space-x-2 mt-3">
                      <Button 
                        size="sm"
                        onClick={handleUpdateStory}
                        disabled={!storyInput.trim() || storyInput === currentProject.storyText}
                      >
                        Update Story
                      </Button>
                      <Button 
                        size="sm"
                        onClick={handleParseStory}
                        disabled={isParsingStory || !currentProject.storyText.trim()}
                      >
                        {isParsingStory ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Parsing...
                          </>
                        ) : (
                          <>
                            <Eye className="h-4 w-4 mr-2" />
                            Parse Story
                          </>
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Characters */}
                {currentProject.characters.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Characters</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {currentProject.characters.map((char) => (
                        <div key={char.id} className="p-2 rounded-lg bg-muted/20">
                          <div className="font-medium">{char.name}</div>
                          {char.appearance.age && (
                            <div className="text-xs text-muted-foreground">
                              {char.appearance.age} {char.appearance.gender}
                            </div>
                          )}
                          {char.appearance.outfit && (
                            <div className="text-xs text-muted-foreground">
                              {char.appearance.outfit}
                            </div>
                          )}
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* Main Panel - Comic Panels */}
              <div className="lg:col-span-2">
                {currentProject.panels.length > 0 ? (
                  <Card>
                    <CardHeader>
                      <CardTitle>Comic Panels</CardTitle>
                      <CardDescription>
                        Generated panels from your story. Click to select and generate images.
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {currentProject.panels.map((panel, index) => (
                          <div
                            key={panel.id}
                            className={`comic-panel cursor-pointer transition-all duration-200 p-4 ${
                              selectedPanelId === panel.id ? 'ring-2 ring-primary' : ''
                            }`}
                            onClick={() => selectPanel(panel.id)}
                          >
                            <div className="aspect-[4/3] bg-muted/30 rounded-lg mb-3 flex items-center justify-center overflow-hidden">
                              {panel.imageDataUrl ? (
                                <img 
                                  src={panel.imageDataUrl} 
                                  alt={`Panel ${index + 1}`}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="text-center">
                                  <Sparkles className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                                  <p className="text-sm text-muted-foreground">Click to generate</p>
                                </div>
                              )}
                            </div>
                            
                            <div className="space-y-2">
                              <div className="text-sm font-medium">Panel {index + 1}</div>
                              <div className="text-xs text-muted-foreground line-clamp-2">
                                {panel.sceneSummary}
                              </div>
                              
                              {panel.charactersInFrame.length > 0 && (
                                <div className="text-xs text-blue-400">
                                  Characters: {panel.charactersInFrame.join(', ')}
                                </div>
                              )}
                              
                              {panel.dialogues.length > 0 && (
                                <div className="space-y-1">
                                  {panel.dialogues.slice(0, 2).map((dialogue) => (
                                    <div key={dialogue.id} className="text-xs bg-muted/30 p-2 rounded">
                                      {dialogue.speaker && (
                                        <span className="font-medium">{dialogue.speaker}: </span>
                                      )}
                                      "{dialogue.text}"
                                    </div>
                                  ))}
                                  {panel.dialogues.length > 2 && (
                                    <div className="text-xs text-muted-foreground">
                                      +{panel.dialogues.length - 2} more
                                    </div>
                                  )}
                                </div>
                              )}
                              
                              <Button 
                                size="sm" 
                                className="w-full"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  generatePanelImage(panel.id)
                                }}
                                disabled={isGeneratingImage}
                              >
                                {isGeneratingImage ? (
                                  <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                                ) : panel.imageDataUrl ? (
                                  <CheckCircle className="h-3 w-3 mr-1" />
                                ) : (
                                  <Sparkles className="h-3 w-3 mr-1" />
                                )}
                                {panel.imageDataUrl ? 'Regenerate' : 'Generate'}
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ) : currentProject.scenes.length > 0 ? (
                  <Card className="border-green-500/20">
                    <CardContent className="p-8 text-center">
                      <CheckCircle className="h-16 w-16 text-green-400 mx-auto mb-4" />
                      <h3 className="text-xl font-semibold mb-2">Story Parsed Successfully!</h3>
                      <p className="text-muted-foreground mb-4">
                        Found {currentProject.scenes.length} scenes and {currentProject.characters.length} characters.
                        Panels are ready for image generation.
                      </p>
                      <Button onClick={handleGenerateImages}>
                        <Sparkles className="h-4 w-4 mr-2" />
                        Generate All Images
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  <Card className="border-blue-500/20">
                    <CardContent className="p-8 text-center">
                      <Eye className="h-16 w-16 text-blue-400 mx-auto mb-4" />
                      <h3 className="text-xl font-semibold mb-2">Ready to Parse!</h3>
                      <p className="text-muted-foreground mb-4">
                        Your story is loaded. Click "Parse Story" to analyze scenes and characters.
                      </p>
                      <Button onClick={handleParseStory} disabled={isParsingStory}>
                        {isParsingStory ? (
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        ) : (
                          <Eye className="h-4 w-4 mr-2" />
                        )}
                        Parse Story
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
