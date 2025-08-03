"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Play, Pause, SkipBack, SkipForward } from "lucide-react"

interface TimelineSliderProps {
  currentTime: Date
  timeRange: [Date, Date]
  onTimeChange: (time: Date) => void
  onRangeChange: (range: [Date, Date]) => void
}

export function TimelineSlider({ currentTime, timeRange, onTimeChange, onRangeChange }: TimelineSliderProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [dragType, setDragType] = useState<"current" | "start" | "end" | null>(null)
  const sliderRef = useRef<HTMLDivElement>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  const [startTime, endTime] = timeRange
  const totalDuration = endTime.getTime() - startTime.getTime()
  const currentPosition = ((currentTime.getTime() - startTime.getTime()) / totalDuration) * 100

  useEffect(() => {
    if (isPlaying) {
      intervalRef.current = setInterval(() => {
        const newTime = new Date(currentTime.getTime() + 60 * 60 * 1000) // Advance by 1 hour
        if (newTime.getTime() <= endTime.getTime()) {
          onTimeChange(newTime)
        } else {
          setIsPlaying(false)
        }
      }, 1000)
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
  }, [isPlaying, currentTime, onTimeChange, endTime])

  const handleMouseDown = (e: React.MouseEvent, type: "current" | "start" | "end") => {
    e.preventDefault()
    setIsDragging(true)
    setDragType(type)
  }

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging || !sliderRef.current || !dragType) return

    const rect = sliderRef.current.getBoundingClientRect()
    const percentage = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100))
    const newTime = new Date(startTime.getTime() + (percentage / 100) * totalDuration)

    switch (dragType) {
      case "current":
        if (newTime.getTime() >= startTime.getTime() && newTime.getTime() <= endTime.getTime()) {
          onTimeChange(newTime)
        }
        break
      case "start":
        if (newTime.getTime() < endTime.getTime()) {
          onRangeChange([newTime, endTime])
        }
        break
      case "end":
        if (newTime.getTime() > startTime.getTime()) {
          onRangeChange([startTime, newTime])
        }
        break
    }
  }

  const handleMouseUp = () => {
    setIsDragging(false)
    setDragType(null)
  }

  useEffect(() => {
    if (isDragging) {
      document.addEventListener("mousemove", handleMouseMove)
      document.addEventListener("mouseup", handleMouseUp)
      return () => {
        document.removeEventListener("mousemove", handleMouseMove)
        document.removeEventListener("mouseup", handleMouseUp)
      }
    }
  }, [isDragging, dragType, startTime, endTime, totalDuration, onTimeChange, onRangeChange])

  const formatDate = (date: Date) => {
    return date.toLocaleDateString() + " " + date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  }

  const stepBackward = () => {
    const newTime = new Date(currentTime.getTime() - 60 * 60 * 1000)
    if (newTime.getTime() >= startTime.getTime()) {
      onTimeChange(newTime)
    }
  }

  const stepForward = () => {
    const newTime = new Date(currentTime.getTime() + 60 * 60 * 1000)
    if (newTime.getTime() <= endTime.getTime()) {
      onTimeChange(newTime)
    }
  }

  return (
    <Card className="p-6">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Timeline Control</h3>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={stepBackward}>
              <SkipBack className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={() => setIsPlaying(!isPlaying)}>
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </Button>
            <Button variant="outline" size="sm" onClick={stepForward}>
              <SkipForward className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-sm text-gray-600">
            <span>{formatDate(startTime)}</span>
            <span className="font-medium">{formatDate(currentTime)}</span>
            <span>{formatDate(endTime)}</span>
          </div>

          <div ref={sliderRef} className="relative h-8 bg-gray-200 rounded-lg cursor-pointer">
            {/* Timeline track */}
            <div className="absolute inset-0 bg-gradient-to-r from-orange-400 to-orange-500 rounded-lg" />

            {/* Range indicators */}
            <div
              className="absolute top-1 bottom-1 w-3 bg-gray-600 rounded cursor-ew-resize hover:bg-gray-700"
              style={{ left: "0%" }}
              onMouseDown={(e) => handleMouseDown(e, "start")}
            />
            <div
              className="absolute top-1 bottom-1 w-3 bg-gray-600 rounded cursor-ew-resize hover:bg-gray-700"
              style={{ right: "0%" }}
              onMouseDown={(e) => handleMouseDown(e, "end")}
            />

            {/* Current time indicator */}
            <div
              className="absolute top-0 bottom-0 w-4 bg-white border-2 border-orange-600 rounded-full cursor-grab hover:cursor-grabbing shadow-lg"
              style={{ left: `calc(${currentPosition}% - 8px)` }}
              onMouseDown={(e) => handleMouseDown(e, "current")}
            />
          </div>
        </div>

        <div className="text-xs text-gray-500 text-center">
          30-day window • Hourly resolution • {isPlaying ? "Playing" : "Paused"}
        </div>
      </div>
    </Card>
  )
}
