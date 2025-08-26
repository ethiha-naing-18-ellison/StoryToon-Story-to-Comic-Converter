'use client'

import { useState, useEffect } from 'react'
import { CheckCircle, AlertCircle, Loader2, Settings } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

interface ProviderStatusData {
  success: boolean
  connected?: boolean
  currentProvider: string
  availableProviders: string[]
  localSD?: {
    baseUrl: string
    currentModel: string
    availableModels?: string[]
    config?: Record<string, string>
  }
  error?: string
}

export default function ProviderStatus() {
  const [status, setStatus] = useState<ProviderStatusData | null>(null)
  const [loading, setLoading] = useState(false)
  const [testing, setTesting] = useState(false)
  const [open, setOpen] = useState(false)

  const fetchStatus = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/generate-image')
      const data = await response.json()
      setStatus(data)
    } catch (error) {
      console.error('Failed to fetch provider status:', error)
    } finally {
      setLoading(false)
    }
  }

  const testConnection = async () => {
    setTesting(true)
    try {
      const response = await fetch('/api/test-sd')
      const data = await response.json()
      
      if (data.success) {
        setStatus(prev => prev ? {
          ...prev,
          localSD: {
            baseUrl: data.baseUrl,
            currentModel: data.currentModel,
            availableModels: data.availableModels,
            config: data.config
          }
        } : null)
      }
      
      return data
    } catch (error) {
      console.error('Failed to test SD connection:', error)
      return { success: false, error: 'Connection failed' }
    } finally {
      setTesting(false)
    }
  }

  useEffect(() => {
    fetchStatus()
  }, [])

  if (loading && !status) {
    return (
      <div className="flex items-center space-x-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span>Loading provider status...</span>
      </div>
    )
  }

  const isLocal = status?.currentProvider === 'local'
  const isConnected = status?.connected !== false

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="flex items-center space-x-2">
          {isLocal ? (
            isConnected ? (
              <CheckCircle className="h-4 w-4 text-green-500" />
            ) : (
              <AlertCircle className="h-4 w-4 text-red-500" />
            )
          ) : (
            <CheckCircle className="h-4 w-4 text-blue-500" />
          )}
          <span>{status?.currentProvider || 'mock'}</span>
          <Settings className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Image Generation Provider Status</DialogTitle>
          <DialogDescription>
            Current configuration and connection status
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Current Provider</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2">
                {isLocal ? (
                  isConnected ? (
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  ) : (
                    <AlertCircle className="h-5 w-5 text-red-500" />
                  )
                ) : (
                  <CheckCircle className="h-5 w-5 text-blue-500" />
                )}
                <span className="font-medium text-lg capitalize">
                  {status?.currentProvider || 'mock'}
                </span>
              </div>
              
              {isLocal && (
                <div className="mt-4 space-y-2">
                  <p className="text-sm">
                    <strong>Base URL:</strong> {status?.localSD?.baseUrl}
                  </p>
                  <p className="text-sm">
                    <strong>Model:</strong> {status?.localSD?.currentModel}
                  </p>
                  
                  <Button 
                    onClick={testConnection} 
                    disabled={testing}
                    size="sm"
                    className="mt-2"
                  >
                    {testing ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Testing...
                      </>
                    ) : (
                      'Test Connection'
                    )}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {isLocal && status?.localSD?.availableModels && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Available Models</CardTitle>
                <CardDescription>
                  Models available in your Stable Diffusion WebUI
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-2 max-h-40 overflow-y-auto">
                  {status.localSD.availableModels.map((model, index) => (
                    <div
                      key={index}
                      className={`p-2 rounded text-sm ${
                        model === status?.localSD?.currentModel
                          ? 'bg-primary/10 border border-primary/20'
                          : 'bg-muted/30'
                      }`}
                    >
                      {model}
                      {model === status?.localSD?.currentModel && (
                        <span className="ml-2 text-xs text-primary">(current)</span>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Setup Instructions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div>
                <strong>To use Local Stable Diffusion:</strong>
                <ol className="list-decimal list-inside mt-2 space-y-1 text-muted-foreground">
                  <li>Download AUTOMATIC1111 WebUI</li>
                  <li>Download a comic/manga model (e.g., anything-v5)</li>
                  <li>Start WebUI with: <code className="bg-muted px-1 rounded">--api --cors-allow-origins=http://localhost:3000</code></li>
                  <li>Create .env.local with: <code className="bg-muted px-1 rounded">IMAGE_PROVIDER=local</code></li>
                </ol>
              </div>
              
              <div>
                <strong>Current .env.local should contain:</strong>
                <pre className="bg-muted p-2 rounded mt-2 text-xs overflow-x-auto">
{`IMAGE_PROVIDER=local
LOCAL_SD_BASE_URL=http://127.0.0.1:7860
LOCAL_SD_MODEL=your-model-name.safetensors`}
                </pre>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  )
}
