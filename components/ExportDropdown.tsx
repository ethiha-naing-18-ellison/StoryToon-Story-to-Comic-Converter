'use client'

import { useState } from 'react'
import { Download, FileImage, FileText, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useProjectStore } from '@/state/useProjectStore'
import { arePanelsReadyForExport } from '@/lib/export/exportUtils'

interface ExportDropdownProps {
  size?: 'default' | 'sm' | 'lg'
  variant?: 'default' | 'outline' | 'secondary' | 'ghost'
}

export default function ExportDropdown({ 
  size = 'sm', 
  variant = 'outline' 
}: ExportDropdownProps) {
  const { 
    currentProject, 
    exportProject, 
    exportPanelsAsPNG, 
    exportComicAsPDF 
  } = useProjectStore()
  
  const [exportingPNG, setExportingPNG] = useState(false)
  const [exportingPDF, setExportingPDF] = useState(false)

  if (!currentProject) return null

  const panelsReady = arePanelsReadyForExport(currentProject)

  const handleExportPNG = async () => {
    if (!panelsReady) return
    
    setExportingPNG(true)
    try {
      await exportPanelsAsPNG()
    } catch (error) {
      console.error('Export PNG failed:', error)
      // Could add toast notification here
    } finally {
      setExportingPNG(false)
    }
  }

  const handleExportPDF = async () => {
    if (!panelsReady) return
    
    setExportingPDF(true)
    try {
      await exportComicAsPDF()
    } catch (error) {
      console.error('Export PDF failed:', error)
      // Could add toast notification here
    } finally {
      setExportingPDF(false)
    }
  }

  const handleExportJSON = () => {
    exportProject()
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant={variant} size={size}>
          <Download className="h-4 w-4 mr-2" />
          Export
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>Export Options</DropdownMenuLabel>
        <DropdownMenuSeparator />
        
        <DropdownMenuItem 
          onClick={handleExportPNG}
          disabled={!panelsReady || exportingPNG}
          className="cursor-pointer"
        >
          {exportingPNG ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <FileImage className="h-4 w-4 mr-2" />
          )}
          <div className="flex-1">
            <div className="font-medium">PNG Images</div>
            <div className="text-xs text-muted-foreground">
              Download each panel as separate PNG files
            </div>
          </div>
        </DropdownMenuItem>

        <DropdownMenuItem 
          onClick={handleExportPDF}
          disabled={!panelsReady || exportingPDF}
          className="cursor-pointer"
        >
          {exportingPDF ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <FileText className="h-4 w-4 mr-2" />
          )}
          <div className="flex-1">
            <div className="font-medium">PDF Comic Book</div>
            <div className="text-xs text-muted-foreground">
              Complete comic book with title page
            </div>
          </div>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem 
          onClick={handleExportJSON}
          className="cursor-pointer"
        >
          <Download className="h-4 w-4 mr-2" />
          <div className="flex-1">
            <div className="font-medium">Project File</div>
            <div className="text-xs text-muted-foreground">
              Save project data as JSON file
            </div>
          </div>
        </DropdownMenuItem>

        {!panelsReady && (
          <>
            <DropdownMenuSeparator />
            <div className="px-2 py-1.5">
              <div className="text-xs text-muted-foreground">
                Generate panel images first to enable PNG/PDF export
              </div>
            </div>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
