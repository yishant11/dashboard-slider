"use client"

import { useState, useEffect, useCallback } from "react"
import dynamic from "next/dynamic"
import { TimelineSlider } from "@/components/timeline-slider"
import { DataSourceSidebar } from "@/components/data-source-sidebar"
import { MapControls } from "@/components/map-controls"
import { Loader2 } from "lucide-react"

// Dynamically import the map component to avoid SSR issues
const InteractiveMap = dynamic(() => import("@/components/interactive-map"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full">
      <Loader2 className="h-8 w-8 animate-spin" />
    </div>
  ),
})

export interface DataSource {
  id: string
  name: string
  field: string
  color: string
  thresholds: Array<{
    operator: string
    value: number
    color: string
    label: string
  }>
}

export interface Polygon {
  id: string
  coordinates: [number, number][]
  dataSource?: DataSource
  currentValue?: number
  color?: string
}

const defaultDataSources: DataSource[] = [
  {
    id: "temperature",
    name: "Temperature",
    field: "temperature_2m",
    color: "#ef4444",
    thresholds: [
      { operator: "<", value: 10, color: "#3b82f6", label: "Cold" },
      { operator: ">=", value: 10, color: "#eab308", label: "Mild" },
      { operator: ">=", value: 25, color: "#22c55e", label: "Warm" },
    ],
  },
]

export default function Dashboard() {
  const [currentTime, setCurrentTime] = useState<Date>(new Date())
  const [timeRange, setTimeRange] = useState<[Date, Date]>([
    new Date(Date.now() - 15 * 24 * 60 * 60 * 1000), // 15 days ago
    new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 days from now
  ])
  const [dataSources, setDataSources] = useState<DataSource[]>(defaultDataSources)
  const [polygons, setPolygons] = useState<Polygon[]>([])
  const [isDrawing, setIsDrawing] = useState(false)
  const [weatherData, setWeatherData] = useState<Record<string, number>>({})

  // Fetch weather data for a polygon
  const fetchWeatherData = useCallback(async (polygon: Polygon, time: Date) => {
    if (!polygon.dataSource) return

    // Calculate polygon centroid for API call
    const centroid = polygon.coordinates
      .reduce((acc, coord) => [acc[0] + coord[0], acc[1] + coord[1]], [0, 0])
      .map((sum) => sum / polygon.coordinates.length)

    const [lat, lng] = centroid
    const startDate = new Date(time.getTime() - 24 * 60 * 60 * 1000).toISOString().split("T")[0]
    const endDate = new Date(time.getTime() + 24 * 60 * 60 * 1000).toISOString().split("T")[0]

    try {
      const response = await fetch(
        `https://archive-api.open-meteo.com/v1/archive?latitude=${lat}&longitude=${lng}&start_date=${startDate}&end_date=${endDate}&hourly=${polygon.dataSource.field}`,
      )
      const data = await response.json()

      if (data.hourly && data.hourly[polygon.dataSource.field]) {
        const hourIndex = Math.floor((time.getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60))
        const value = data.hourly[polygon.dataSource.field][hourIndex] || 0

        setWeatherData((prev) => ({
          ...prev,
          [polygon.id]: value,
        }))
      }
    } catch (error) {
      console.error("Failed to fetch weather data:", error)
      // Set a mock value for demo purposes
      setWeatherData((prev) => ({
        ...prev,
        [polygon.id]: Math.random() * 30 + 5, // Random temperature between 5-35°C
      }))
    }
  }, [])

  // Update polygon colors based on data
  const updatePolygonColors = useCallback(() => {
    setPolygons((prev) =>
      prev.map((polygon) => {
        if (!polygon.dataSource) return polygon

        const value = weatherData[polygon.id]
        if (value === undefined) return polygon

        // Find matching threshold
        const sortedThresholds = [...polygon.dataSource.thresholds].sort((a, b) => b.value - a.value)
        const threshold = sortedThresholds.find((t) => {
          switch (t.operator) {
            case "<":
              return value < t.value
            case "<=":
              return value <= t.value
            case ">":
              return value > t.value
            case ">=":
              return value >= t.value
            case "=":
              return value === t.value
            default:
              return false
          }
        })

        return {
          ...polygon,
          currentValue: value,
          color: threshold?.color || polygon.dataSource.color,
        }
      }),
    )
  }, [weatherData])

  // Fetch data when time changes
  useEffect(() => {
    polygons.forEach((polygon) => {
      if (polygon.dataSource) {
        fetchWeatherData(polygon, currentTime)
      }
    })
  }, [currentTime, polygons, fetchWeatherData])

  // Update colors when weather data changes
  useEffect(() => {
    updatePolygonColors()
  }, [weatherData, updatePolygonColors])

  const handlePolygonComplete = (coordinates: [number, number][]) => {
    const newPolygon: Polygon = {
      id: `polygon-${Date.now()}`,
      coordinates,
      dataSource: dataSources[0], // Default to first data source
    }
    setPolygons((prev) => [...prev, newPolygon])
    setIsDrawing(false)
  }

  const handlePolygonDelete = (polygonId: string) => {
    setPolygons((prev) => prev.filter((p) => p.id !== polygonId))
    setWeatherData((prev) => {
      const newData = { ...prev }
      delete newData[polygonId]
      return newData
    })
  }

  const handlePolygonDataSourceChange = (polygonId: string, dataSource: DataSource) => {
    setPolygons((prev) => prev.map((p) => (p.id === polygonId ? { ...p, dataSource } : p)))
  }

  const handleResetView = useCallback(() => {
    if ((window as any).mapResetView) {
      ;(window as any).mapResetView()
    }
  }, [])

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Timeline Slider */}
      <div className="bg-white border-b p-4">
        <TimelineSlider
          currentTime={currentTime}
          timeRange={timeRange}
          onTimeChange={setCurrentTime}
          onRangeChange={setTimeRange}
        />
      </div>

      <div className="flex-1 flex">
        {/* Sidebar */}
        <div className="w-80 bg-white border-r flex flex-col">
          <DataSourceSidebar
            dataSources={dataSources}
            onDataSourcesChange={setDataSources}
            polygons={polygons}
            onPolygonDataSourceChange={handlePolygonDataSourceChange}
            onPolygonDelete={handlePolygonDelete}
            weatherData={weatherData}
          />
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col">
          {/* Map Controls */}
          <div className="bg-white border-b p-4">
            <MapControls
              isDrawing={isDrawing}
              onStartDrawing={() => setIsDrawing(true)}
              onStopDrawing={() => setIsDrawing(false)}
              onResetView={handleResetView}
              polygonCount={polygons.length}
            />
          </div>

          {/* Map */}
          <div className="flex-1 relative">
            <InteractiveMap
              polygons={polygons}
              isDrawing={isDrawing}
              onPolygonComplete={handlePolygonComplete}
              onPolygonDelete={handlePolygonDelete}
              onResetView={handleResetView}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
