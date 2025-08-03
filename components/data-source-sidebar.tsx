"use client"

import { useState } from "react"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Trash2, Plus, Circle } from "lucide-react"
import type { DataSource, Polygon } from "@/app/page"

interface DataSourceSidebarProps {
  dataSources: DataSource[]
  onDataSourcesChange: (dataSources: DataSource[]) => void
  polygons: Polygon[]
  onPolygonDataSourceChange: (polygonId: string, dataSource: DataSource) => void
  onPolygonDelete: (polygonId: string) => void
  weatherData: Record<string, number>
}

export function DataSourceSidebar({
  dataSources,
  onDataSourcesChange,
  polygons,
  onPolygonDataSourceChange,
  onPolygonDelete,
  weatherData,
}: DataSourceSidebarProps) {
  const [newThreshold, setNewThreshold] = useState({ operator: ">=", value: 0, color: "#3b82f6", label: "" })

  const addThreshold = (dataSourceId: string) => {
    if (!newThreshold.label) return

    onDataSourcesChange(
      dataSources.map((ds) =>
        ds.id === dataSourceId ? { ...ds, thresholds: [...ds.thresholds, { ...newThreshold }] } : ds,
      ),
    )
    setNewThreshold({ operator: ">=", value: 0, color: "#3b82f6", label: "" })
  }

  const removeThreshold = (dataSourceId: string, thresholdIndex: number) => {
    onDataSourcesChange(
      dataSources.map((ds) =>
        ds.id === dataSourceId ? { ...ds, thresholds: ds.thresholds.filter((_, i) => i !== thresholdIndex) } : ds,
      ),
    )
  }

  return (
    <div className="p-4 space-y-4 overflow-y-auto">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Data Sources</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {dataSources.map((dataSource) => (
            <div key={dataSource.id} className="space-y-3 p-3 border rounded-lg">
              <div className="flex items-center gap-2">
                <Circle className="h-4 w-4" style={{ color: dataSource.color }} fill="currentColor" />
                <span className="font-medium">{dataSource.name}</span>
                <Badge variant="secondary" className="text-xs">
                  {dataSource.field}
                </Badge>
              </div>

              <div className="space-y-2">
                <div className="text-sm font-medium">Thresholds:</div>
                {dataSource.thresholds.map((threshold, index) => (
                  <div key={index} className="flex items-center gap-2 text-sm">
                    <Circle className="h-3 w-3" style={{ color: threshold.color }} fill="currentColor" />
                    <span className="font-mono">
                      {threshold.operator} {threshold.value}
                    </span>
                    <span>→ {threshold.label}</span>
                    <Button variant="ghost" size="sm" onClick={() => removeThreshold(dataSource.id, index)}>
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                ))}

                <div className="flex items-center gap-2 pt-2 border-t">
                  <Select
                    value={newThreshold.operator}
                    onValueChange={(value) => setNewThreshold((prev) => ({ ...prev, operator: value }))}
                  >
                    <SelectTrigger className="w-16">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="<">{"<"}</SelectItem>
                      <SelectItem value="<=">{"<="}</SelectItem>
                      <SelectItem value=">">{">"}</SelectItem>
                      <SelectItem value=">=">{">="}</SelectItem>
                      <SelectItem value="=">{"="}</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input
                    type="number"
                    placeholder="Value"
                    className="w-20"
                    value={newThreshold.value}
                    onChange={(e) => setNewThreshold((prev) => ({ ...prev, value: Number(e.target.value) }))}
                  />
                  <Input
                    placeholder="Label"
                    className="flex-1"
                    value={newThreshold.label}
                    onChange={(e) => setNewThreshold((prev) => ({ ...prev, label: e.target.value }))}
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => addThreshold(dataSource.id)}
                    disabled={!newThreshold.label}
                  >
                    <Plus className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Polygons ({polygons.length})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {polygons.length === 0 ? (
            <div className="text-sm text-gray-500 text-center py-4">
              No polygons drawn yet. Use the drawing tool to create polygons on the map.
            </div>
          ) : (
            polygons.map((polygon) => (
              <div key={polygon.id} className="p-3 border rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Circle className="h-4 w-4" style={{ color: polygon.color || "#6b7280" }} fill="currentColor" />
                    <span className="text-sm font-medium">Polygon {polygon.id.split("-")[1]}</span>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => onPolygonDelete(polygon.id)}>
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>

                <Select
                  value={polygon.dataSource?.id || ""}
                  onValueChange={(value) => {
                    const dataSource = dataSources.find((ds) => ds.id === value)
                    if (dataSource) {
                      onPolygonDataSourceChange(polygon.id, dataSource)
                    }
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select data source" />
                  </SelectTrigger>
                  <SelectContent>
                    {dataSources.map((ds) => (
                      <SelectItem key={ds.id} value={ds.id}>
                        {ds.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {polygon.currentValue !== undefined && (
                  <div className="text-xs text-gray-600">
                    Current value: {polygon.currentValue.toFixed(1)}
                    {polygon.dataSource?.field === "temperature_2m" ? "°C" : ""}
                  </div>
                )}
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  )
}
