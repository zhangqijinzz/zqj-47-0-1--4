import { useState } from "react"
import { useGreenhouseStore } from "@/store/greenhouse"
import { Save, Pencil, RefreshCw, Trash2, Check, X, Plus, Sun, CloudRain, Snowflake, Cloud, Star, Volume2, VolumeX, Music } from "lucide-react"
import type { WeatherType, TimeOfDay, WindowsillType, BgMusicType, EnvironmentPreset } from "@/types"
import { motion, AnimatePresence } from "framer-motion"

const WEATHER_ICONS: Record<WeatherType, typeof Sun> = {
  sunny: Sun,
  rainy: CloudRain,
  snowy: Snowflake,
  cloudy: Cloud,
  starry: Star,
}

const WEATHER_NAMES: Record<WeatherType, string> = {
  sunny: "晴",
  rainy: "雨",
  snowy: "雪",
  cloudy: "云",
  starry: "星",
}

const TIME_NAMES: Record<TimeOfDay, string> = {
  morning: "晨",
  afternoon: "午",
  evening: "昏",
  night: "夜",
}

const SILL_NAMES: Record<WindowsillType, string> = {
  wooden: "木",
  marble: "石",
  brick: "砖",
  concrete: "泥",
}

const MUSIC_ICONS: Record<BgMusicType, typeof Volume2> = {
  rain: CloudRain,
  forest: Cloud,
  piano: Music,
  none: VolumeX,
}

function PresetSummary({ preset }: { preset: EnvironmentPreset }) {
  const WeatherIcon = WEATHER_ICONS[preset.environment.weather]
  const MusicIcon = MUSIC_ICONS[preset.environment.bgMusic]
  return (
    <div className="flex items-center gap-1 text-xs text-stone-500">
      <WeatherIcon size={12} />
      <span>{WEATHER_NAMES[preset.environment.weather]}</span>
      <span>·</span>
      <span>{TIME_NAMES[preset.environment.timeOfDay]}</span>
      <span>·</span>
      <span>{SILL_NAMES[preset.environment.windowsill]}</span>
      <span>·</span>
      <MusicIcon size={12} />
    </div>
  )
}

interface Props {
  timeOfDay: TimeOfDay
}

export default function EnvironmentPresets({ timeOfDay }: Props) {
  const { presets, environment, savePreset, applyPreset, renamePreset, updatePreset, deletePreset } = useGreenhouseStore()
  const [showSaveInput, setShowSaveInput] = useState(false)
  const [newPresetName, setNewPresetName] = useState("")
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingName, setEditingName] = useState("")

  const textColor = timeOfDay === "night" ? "text-stone-300" : "text-stone-600"
  const isActive = (preset: EnvironmentPreset) =>
    preset.environment.weather === environment.weather &&
    preset.environment.timeOfDay === environment.timeOfDay &&
    preset.environment.windowsill === environment.windowsill &&
    preset.environment.bgMusic === environment.bgMusic

  const handleSave = () => {
    const name = newPresetName.trim()
    if (!name) return
    savePreset(name)
    setNewPresetName("")
    setShowSaveInput(false)
  }

  const handleStartRename = (preset: EnvironmentPreset) => {
    setEditingId(preset.id)
    setEditingName(preset.name)
  }

  const handleConfirmRename = () => {
    if (!editingId) return
    const name = editingName.trim()
    if (!name) {
      setEditingId(null)
      return
    }
    renamePreset(editingId, name)
    setEditingId(null)
  }

  const handleCancelRename = () => {
    setEditingId(null)
    setEditingName("")
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className={`text-xs font-bold ${textColor}`}>氛围预设</p>
        {!showSaveInput ? (
          <button
            onClick={() => setShowSaveInput(true)}
            className="flex items-center gap-1 text-xs text-green-600 hover:text-green-700 transition-colors"
          >
            <Plus size={14} />
            保存当前
          </button>
        ) : (
          <div className="flex items-center gap-1">
            <button
              onClick={() => {
                setShowSaveInput(false)
                setNewPresetName("")
              }}
              className="p-1 text-stone-400 hover:text-stone-600 transition-colors"
            >
              <X size={14} />
            </button>
          </div>
        )}
      </div>

      <AnimatePresence>
        {showSaveInput && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="flex items-center gap-2 mb-2">
              <input
                type="text"
                value={newPresetName}
                onChange={(e) => setNewPresetName(e.target.value)}
                placeholder="输入预设名称..."
                className="flex-1 px-3 py-1.5 rounded-lg text-sm border border-stone-200 focus:border-green-500 focus:outline-none bg-white"
                onKeyDown={(e) => e.key === "Enter" && handleSave()}
                autoFocus
              />
              <button
                onClick={handleSave}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs text-white pixel-btn-primary"
              >
                <Save size={14} />
                保存
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
        {presets.length === 0 ? (
          <p className="text-xs text-stone-400 text-center py-3">暂无预设，点击上方保存</p>
        ) : (
          presets.map((preset) => {
            const active = isActive(preset)
            const isEditing = editingId === preset.id
            return (
              <motion.div
                key={preset.id}
                layout
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all ${
                  active
                    ? "bg-green-100 border-2 border-green-500"
                    : "bg-white border border-stone-200 hover:border-green-300"
                }`}
              >
                <button
                  onClick={() => applyPreset(preset.id)}
                  className="flex-1 text-left min-w-0"
                  disabled={active}
                >
                  {isEditing ? (
                    <input
                      type="text"
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      className="w-full px-2 py-0.5 rounded text-sm border border-green-400 focus:outline-none bg-white"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleConfirmRename()
                        if (e.key === "Escape") handleCancelRename()
                      }}
                      autoFocus
                      onClick={(e) => e.stopPropagation()}
                    />
                  ) : (
                    <>
                      <p className={`text-sm font-medium truncate ${active ? "text-green-700" : "text-stone-700"}`}>
                        {preset.name}
                        {active && <span className="ml-1 text-xs">· 当前</span>}
                      </p>
                      <PresetSummary preset={preset} />
                    </>
                  )}
                </button>

                <div className="flex items-center gap-0.5 shrink-0">
                  {isEditing ? (
                    <>
                      <button
                        onClick={handleConfirmRename}
                        className="p-1.5 rounded-md text-green-600 hover:bg-green-50 transition-colors"
                        title="确认"
                      >
                        <Check size={14} />
                      </button>
                      <button
                        onClick={handleCancelRename}
                        className="p-1.5 rounded-md text-stone-400 hover:bg-stone-100 transition-colors"
                        title="取消"
                      >
                        <X size={14} />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => handleStartRename(preset)}
                        className="p-1.5 rounded-md text-stone-400 hover:bg-stone-100 hover:text-stone-600 transition-colors"
                        title="重命名"
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        onClick={() => updatePreset(preset.id)}
                        className="p-1.5 rounded-md text-stone-400 hover:bg-stone-100 hover:text-blue-600 transition-colors"
                        title="更新为当前配置"
                      >
                        <RefreshCw size={13} />
                      </button>
                      <button
                        onClick={() => deletePreset(preset.id)}
                        className="p-1.5 rounded-md text-stone-400 hover:bg-stone-100 hover:text-red-500 transition-colors"
                        title="删除"
                      >
                        <Trash2 size={13} />
                      </button>
                    </>
                  )}
                </div>
              </motion.div>
            )
          })
        )}
      </div>
    </div>
  )
}
