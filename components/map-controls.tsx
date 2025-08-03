"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Pencil, Square, RotateCcw } from "lucide-react"

interface MapControlsProps {
  isDrawing: boolean
  onStartDrawing: () => void
  onStopDrawing: () => void
  onResetView: () => void
  polygonCount: number
}

export function MapControls({ isDrawing, onStartDrawing, onStopDrawing, onResetView, polygonCount }: MapControlsProps) {
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h3 className="text-lg font-semibold">Map Controls</h3>
          <Badge variant="secondary">
            {polygonCount} polygon{polygonCount !== 1 ? "s" : ""}
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant={isDrawing ? "default" : "outline"}
            onClick={isDrawing ? onStopDrawing : onStartDrawing}
            className="flex items-center gap-2"
          >
            {isDrawing ? (
              <>
                <Square className="h-4 w-4" />
                Stop Drawing
              </>
            ) : (
              <>
                <Pencil className="h-4 w-4" />
                Draw Polygon
              </>
            )}
          </Button>

          <Button variant="outline" size="sm" onClick={onResetView}>
            <RotateCcw className="h-4 w-4" />
            Reset View
          </Button>
        </div>
      </div>

      <div className="mt-3 text-sm text-gray-600">
        {isDrawing
          ? "Click on the map to add points to your polygon. Click the first point again to complete."
          : "Use the drawing tool to create polygons on the map for data analysis."}
      </div>
    </Card>
  )
}
