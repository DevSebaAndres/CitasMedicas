import { useState } from 'react'
import type { OdontogramaEstado, EstadoPieza, CaraPieza } from '../../types'
import { FDI_ADULTO, FDI_DECIDUO, ESTADO_PIEZA_COLORS, ESTADO_PIEZA_LABELS } from '../../types'

interface OdontogramProps {
  type: 'adulto' | 'deciduo' | 'mixto'
  states: OdontogramaEstado[]
  onToothClick: (fdi: number) => void
  selectedFDI?: number
}

// Get state color for a tooth
function getToothColor(fdi: number, states: OdontogramaEstado[]): string {
  const state = states.find(s => s.numero_fdi === fdi && s.activo)
  if (!state || state.estado === 'sana') return '#FFFFFF'
  return ESTADO_PIEZA_COLORS[state.estado as EstadoPieza] ?? '#FFFFFF'
}

function getToothState(fdi: number, states: OdontogramaEstado[]): OdontogramaEstado | null {
  return states.find(s => s.numero_fdi === fdi && s.activo) ?? null
}

// Individual tooth as SVG shape (simplified anatomical)
function ToothShape({ fdi, state, selected, isDeciduo, onClick }: {
  fdi: number
  state: OdontogramaEstado | null
  selected: boolean
  isDeciduo: boolean
  onClick: () => void
}) {
  const color = state && state.estado !== 'sana' ? ESTADO_PIEZA_COLORS[state.estado as EstadoPieza] : '#FFFFFF'
  const borderColor = selected ? '#00A8C6' : '#9CA3AF'
  const bgColor = isDeciduo ? '#E0F2FE' : 'white'

  const caras: CaraPieza[] = ['vestibular', 'mesial', 'distal', 'lingual', 'oclusal']
  const affectedFaces: string[] = state?.caras_afectadas ? JSON.parse(state.caras_afectadas) : []

  const facePositions = {
    vestibular: { x: 10, y: 2, w: 20, h: 8 },
    lingual: { x: 10, y: 30, w: 20, h: 8 },
    mesial: { x: 2, y: 10, w: 8, h: 20 },
    distal: { x: 30, y: 10, w: 8, h: 20 },
    oclusal: { x: 10, y: 10, w: 20, h: 20 },
  }

  const faceColor = (face: CaraPieza) => {
    if (!state || state.estado === 'sana') return isDeciduo ? '#BFDBFE' : '#F9FAFB'
    if (affectedFaces.includes(face) || affectedFaces.length === 0) return color
    return isDeciduo ? '#BFDBFE' : '#F3F4F6'
  }

  // Special symbols
  const isAbsent = state?.estado === 'ausente'
  const isImplant = state?.estado === 'implante'
  const isCrown = state?.estado === 'corona'
  const isEndo = state?.estado === 'endodoncia'
  const isFractura = state?.estado === 'fractura'

  return (
    <div className="flex flex-col items-center cursor-pointer group" onClick={onClick}>
      <span className="text-xs text-gray-400 mb-0.5 font-mono" style={{ fontSize: 9 }}>{fdi}</span>
      <div className={`relative rounded border-2 transition-all duration-150 ${selected ? 'shadow-lg scale-110' : 'hover:scale-105'}`}
        style={{ width: 40, height: 40, borderColor, backgroundColor: bgColor }}>
        {isAbsent ? (
          // X for absent tooth
          <svg viewBox="0 0 40 40" className="absolute inset-0 w-full h-full">
            <line x1="4" y1="4" x2="36" y2="36" stroke="#1F2937" strokeWidth="3" strokeLinecap="round" />
            <line x1="36" y1="4" x2="4" y2="36" stroke="#1F2937" strokeWidth="3" strokeLinecap="round" />
          </svg>
        ) : isCrown ? (
          <svg viewBox="0 0 40 40" className="absolute inset-0 w-full h-full">
            <rect x="2" y="2" width="36" height="36" rx="4" fill="#EAB308" fillOpacity="0.6" stroke="#CA8A04" strokeWidth="1.5" />
            <text x="20" y="26" textAnchor="middle" fontSize="16" fill="#78350F">♛</text>
          </svg>
        ) : isImplant ? (
          <svg viewBox="0 0 40 40" className="absolute inset-0 w-full h-full">
            <rect x="2" y="2" width="36" height="36" rx="4" fill="#6B7280" fillOpacity="0.3" />
            <text x="20" y="28" textAnchor="middle" fontSize="22" fill="#374151">⌶</text>
          </svg>
        ) : isFractura ? (
          <svg viewBox="0 0 40 40" className="absolute inset-0 w-full h-full">
            <rect x="2" y="2" width="36" height="36" rx="2" fill="white" />
            <line x1="20" y1="2" x2="32" y2="38" stroke="#EF4444" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="8" y1="2" x2="20" y2="38" stroke="#EF4444" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        ) : isEndo ? (
          <svg viewBox="0 0 40 40" className="absolute inset-0 w-full h-full">
            <rect x="2" y="2" width="36" height="36" rx="2" fill="white" />
            {[8, 14, 20, 26, 32].map(x => (
              <line key={x} x1={x} y1="4" x2={x} y2="36" stroke="#DC2626" strokeWidth="2" />
            ))}
          </svg>
        ) : (
          // Normal 5-face display
          <svg viewBox="0 0 40 40" className="absolute inset-0 w-full h-full">
            {caras.map(face => {
              const pos = facePositions[face]
              return (
                <rect key={face}
                  x={pos.x} y={pos.y} width={pos.w} height={pos.h}
                  rx={face === 'oclusal' ? 2 : 1}
                  fill={faceColor(face)}
                  stroke={borderColor}
                  strokeWidth="0.5"
                />
              )
            })}
          </svg>
        )}
      </div>
    </div>
  )
}

// Row of teeth
function ToothRow({ teeth, states, selectedFDI, isDeciduo, onToothClick }: {
  teeth: number[]
  states: OdontogramaEstado[]
  selectedFDI?: number
  isDeciduo: boolean
  onToothClick: (fdi: number) => void
}) {
  return (
    <div className="flex gap-1 justify-center">
      {teeth.map(fdi => (
        <ToothShape
          key={fdi}
          fdi={fdi}
          state={getToothState(fdi, states)}
          selected={selectedFDI === fdi}
          isDeciduo={isDeciduo}
          onClick={() => onToothClick(fdi)}
        />
      ))}
    </div>
  )
}

export default function Odontogram({ type, states, onToothClick, selectedFDI }: OdontogramProps) {
  // FDI quadrants
  const upperRight = [18, 17, 16, 15, 14, 13, 12, 11]
  const upperLeft = [21, 22, 23, 24, 25, 26, 27, 28]
  const lowerLeft = [31, 32, 33, 34, 35, 36, 37, 38]
  const lowerRight = [48, 47, 46, 45, 44, 43, 42, 41]

  const upperRightD = [55, 54, 53, 52, 51]
  const upperLeftD = [61, 62, 63, 64, 65]
  const lowerLeftD = [71, 72, 73, 74, 75]
  const lowerRightD = [85, 84, 83, 82, 81]

  const showDeciduo = type === 'deciduo' || type === 'mixto'
  const showAdulto = type === 'adulto' || type === 'mixto'

  return (
    <div className="bg-white rounded-xl border border-surface-200 p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-dark-300 text-sm">Odontograma FDI — {type.charAt(0).toUpperCase() + type.slice(1)}</h3>
        <div className="flex items-center gap-1 text-xs text-gray-400">
          <span className="border border-brand-300 rounded px-1 py-0.5 text-brand-500">D</span> = Derecha
          <span className="border border-gray-200 rounded px-1 py-0.5 ml-2">I</span> = Izquierda
        </div>
      </div>

      {/* Midline separator label */}
      <div className="flex justify-between text-xs text-gray-300 mb-1 px-4">
        <span>↑ Superior Derecha</span>
        <span>Superior Izquierda ↑</span>
      </div>

      <div className="space-y-2">
        {/* Deciduous upper */}
        {showDeciduo && (
          <div className="flex justify-center gap-8">
            <ToothRow teeth={upperRightD} states={states} selectedFDI={selectedFDI} isDeciduo onToothClick={onToothClick} />
            <div className="w-px bg-surface-200" />
            <ToothRow teeth={upperLeftD} states={states} selectedFDI={selectedFDI} isDeciduo onToothClick={onToothClick} />
          </div>
        )}

        {/* Adult upper */}
        {showAdulto && (
          <div className="flex justify-center gap-8">
            <ToothRow teeth={upperRight} states={states} selectedFDI={selectedFDI} isDeciduo={false} onToothClick={onToothClick} />
            <div className="w-px bg-surface-200" />
            <ToothRow teeth={upperLeft} states={states} selectedFDI={selectedFDI} isDeciduo={false} onToothClick={onToothClick} />
          </div>
        )}

        {/* Midline */}
        <div className="border-t-2 border-dashed border-surface-300 my-1" />

        {/* Adult lower */}
        {showAdulto && (
          <div className="flex justify-center gap-8">
            <ToothRow teeth={lowerRight} states={states} selectedFDI={selectedFDI} isDeciduo={false} onToothClick={onToothClick} />
            <div className="w-px bg-surface-200" />
            <ToothRow teeth={lowerLeft} states={states} selectedFDI={selectedFDI} isDeciduo={false} onToothClick={onToothClick} />
          </div>
        )}

        {/* Deciduous lower */}
        {showDeciduo && (
          <div className="flex justify-center gap-8">
            <ToothRow teeth={lowerRightD} states={states} selectedFDI={selectedFDI} isDeciduo onToothClick={onToothClick} />
            <div className="w-px bg-surface-200" />
            <ToothRow teeth={lowerLeftD} states={states} selectedFDI={selectedFDI} isDeciduo onToothClick={onToothClick} />
          </div>
        )}

        <div className="flex justify-between text-xs text-gray-300 mt-1 px-4">
          <span>↓ Inferior Derecha</span>
          <span>Inferior Izquierda ↓</span>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-4 pt-3 border-t border-surface-100">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Leyenda</p>
        <div className="flex flex-wrap gap-2">
          {Object.entries(ESTADO_PIEZA_LABELS).map(([k, v]) => (
            <div key={k} className="flex items-center gap-1">
              <div className="w-3 h-3 rounded border border-gray-300" style={{ backgroundColor: ESTADO_PIEZA_COLORS[k as EstadoPieza] }} />
              <span className="text-xs text-gray-500">{v}</span>
            </div>
          ))}
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded border border-blue-200" style={{ backgroundColor: '#E0F2FE' }} />
            <span className="text-xs text-gray-500">Temporal</span>
          </div>
        </div>
      </div>
    </div>
  )
}
