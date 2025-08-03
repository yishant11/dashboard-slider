"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import type { Polygon } from "@/app/page"

// Define Leaflet types to avoid import issues
interface LeafletMap {
  setView: (center: [number, number], zoom: number) => LeafletMap
  on: (event: string, handler: (e: LeafletMouseEvent) => void) => void
  off: (event: string, handler: (e: LeafletMouseEvent) => void) => void
  remove: () => void
  distance: (latlng1: LeafletLatLng, latlng2: LeafletLatLng) => number
  removeLayer: (layer: LeafletLayer) => void
  addLayer: (layer: LeafletLayer) => void
  getContainer: () => HTMLElement
}

interface LeafletMouseEvent {
  latlng: LeafletLatLng
}

interface LeafletLatLng {
  lat: number
  lng: number
}

interface LeafletLayer {
  addTo: (map: LeafletMap) => LeafletLayer
  bindPopup: (content: string) => LeafletLayer
  setStyle: (style: Record<string, string | number>) => void
}

interface LeafletStatic {
  map: (element: HTMLElement) => LeafletMap
  tileLayer: (url: string, options: Record<string, string>) => LeafletLayer
  polygon: (coordinates: [number, number][], options: Record<string, string | number>) => LeafletLayer
  polyline: (coordinates: [number, number][], options: Record<string, string | number>) => LeafletLayer
  latLng: (lat: number, lng: number) => LeafletLatLng
  Icon: {
    Default: {
      prototype: Record<string, unknown>
      mergeOptions: (options: Record<string, string>) => void
    }
  }
}

declare global {
  interface Window {
    L: LeafletStatic
    deletePolygon: (polygonId: string) => void
    mapResetView: () => void
  }
}

interface InteractiveMapProps {
  polygons: Polygon[]
  isDrawing: boolean
  onPolygonComplete: (coordinates: [number, number][]) => void
  onPolygonDelete: (polygonId: string) => void
  onResetView?: () => void
}

export default function InteractiveMap({
  polygons,
  isDrawing,
  onPolygonComplete,
  onPolygonDelete,
  onResetView,
}: InteractiveMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<LeafletMap | null>(null)
  const polygonLayersRef = useRef<Map<string, LeafletLayer>>(new Map())
  const [drawingPoints, setDrawingPoints] = useState<[number, number][]>([])
  const drawingLayerRef = useRef<LeafletLayer | null>(null)
  const [isLeafletLoaded, setIsLeafletLoaded] = useState(false)

  const resetView = useCallback(() => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView([52.52, 13.41], 10) // Reset to Berlin coordinates
    }
  }, [])

  // Expose resetView function to parent
  useEffect(() => {
    if (onResetView) {
      // Store the reset function reference
      ;(window as any).mapResetView = resetView
    }
  }, [resetView, onResetView])

  // Load Leaflet dynamically
  useEffect(() => {
    const loadLeaflet = async () => {
      if (typeof window !== "undefined" && !window.L) {
        // Load Leaflet CSS
        const link = document.createElement("link")
        link.rel = "stylesheet"
        link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
        document.head.appendChild(link)

        // Load Leaflet JS
        const script = document.createElement("script")
        script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"
        script.onload = () => {
          // Fix for default markers
          if (window.L && window.L.Icon && window.L.Icon.Default) {
            delete (window.L.Icon.Default.prototype as Record<string, unknown>)._getIconUrl
            window.L.Icon.Default.mergeOptions({
              iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
              iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
              shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
            })
          }
          setIsLeafletLoaded(true)
        }
        document.head.appendChild(script)
      } else if (window.L) {
        setIsLeafletLoaded(true)
      }
    }

    loadLeaflet()
  }, [])

  // Initialize map
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current || !isLeafletLoaded || !window.L) return

    const map = window.L.map(mapRef.current).setView([52.52, 13.41], 10) // Berlin coordinates

    window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap contributors",
    }).addTo(map)

    mapInstanceRef.current = map

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
      }
    }
  }, [isLeafletLoaded])

  const handleMapClick = useCallback(
    (e: LeafletMouseEvent) => {
      if (!isDrawing || !mapInstanceRef.current) return

      const newPoint: [number, number] = [e.latlng.lat, e.latlng.lng]

      setDrawingPoints((prev) => {
        const newPoints = [...prev, newPoint]

        // Check if clicking near the first point to complete polygon
        if (newPoints.length > 2 && mapInstanceRef.current) {
          const firstPoint = newPoints[0]
          const distance = mapInstanceRef.current.distance(e.latlng, window.L.latLng(firstPoint[0], firstPoint[1]))

          if (distance < 50) {
            // 50 meters threshold
            onPolygonComplete(newPoints.slice(0, -1)) // Remove the duplicate last point
            setDrawingPoints([])
            return []
          }
        }

        return newPoints
      })
    },
    [isDrawing, onPolygonComplete],
  )

  // Handle drawing mode
  useEffect(() => {
    const map = mapInstanceRef.current
    if (!map) return

    if (isDrawing) {
      map.on("click", handleMapClick)
      map.getContainer().style.cursor = "crosshair"
    } else {
      map.off("click", handleMapClick)
      map.getContainer().style.cursor = ""
      setDrawingPoints([])
    }

    return () => {
      if (map) {
        map.off("click", handleMapClick)
        map.getContainer().style.cursor = ""
      }
    }
  }, [isDrawing, handleMapClick])

  // Update drawing preview
  useEffect(() => {
    const map = mapInstanceRef.current
    if (!map || !window.L) return

    // Remove existing drawing layer
    if (drawingLayerRef.current) {
      map.removeLayer(drawingLayerRef.current)
      drawingLayerRef.current = null
    }

    // Add new drawing layer if points exist
    if (drawingPoints.length > 1) {
      const polyline = window.L.polyline(drawingPoints, {
        color: "#3b82f6",
        weight: 2,
        dashArray: "5, 5",
      }).addTo(map)

      drawingLayerRef.current = polyline
    }
  }, [drawingPoints])

  // Update polygon layers
  useEffect(() => {
    const map = mapInstanceRef.current
    if (!map || !window.L) return

    // Remove polygons that no longer exist
    polygonLayersRef.current.forEach((layer, id) => {
      if (!polygons.find((p) => p.id === id)) {
        map.removeLayer(layer)
        polygonLayersRef.current.delete(id)
      }
    })

    // Add or update existing polygons
    polygons.forEach((polygon) => {
      const existingLayer = polygonLayersRef.current.get(polygon.id)

      if (existingLayer) {
        // Update existing polygon color
        existingLayer.setStyle({
          fillColor: polygon.color || "#6b7280",
          color: polygon.color || "#6b7280",
        })
      } else {
        // Create new polygon
        const polygonLayer = window.L.polygon(polygon.coordinates, {
          fillColor: polygon.color || "#6b7280",
          fillOpacity: 0.3,
          color: polygon.color || "#6b7280",
          weight: 2,
        }).addTo(map)

        // Add popup with polygon info
        const popupContent = `
          <div>
            <strong>Polygon ${polygon.id.split("-")[1]}</strong><br/>
            ${polygon.dataSource ? `Data Source: ${polygon.dataSource.name}` : "No data source"}<br/>
            ${polygon.currentValue !== undefined ? `Value: ${polygon.currentValue.toFixed(1)}` : "No data"}
            <br/><br/>
            <button onclick="window.deletePolygon('${polygon.id}')" style="background: #ef4444; color: white; border: none; padding: 4px 8px; border-radius: 4px; cursor: pointer;">
              Delete
            </button>
          </div>
        `

        polygonLayer.bindPopup(popupContent)
        polygonLayersRef.current.set(polygon.id, polygonLayer)
      }
    })

    // Add global delete function
    window.deletePolygon = (polygonId: string) => {
      onPolygonDelete(polygonId)
    }
  }, [polygons, onPolygonDelete])

  if (!isLeafletLoaded) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
          <p className="text-gray-600">Loading map...</p>
        </div>
      </div>
    )
  }

  return <div ref={mapRef} className="w-full h-full" style={{ minHeight: "400px" }} />
}
