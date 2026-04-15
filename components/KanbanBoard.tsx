'use client'

import { useState, useEffect, useRef } from 'react'
import { Send, Sparkles, MapPin, Clock, Camera, Utensils, GripVertical } from 'lucide-react'
import createGlobe from 'cobe'
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd'

// --- 🌍 1. THE 3D PARTICLE GLOBE (FIXED PHYSICS) ---
function InteractiveGlobe({ targetLat, targetLng, isFocused }: { targetLat?: number, targetLng?: number, isFocused: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pointerInteracting = useRef<boolean>(false)
  const pointerStart = useRef({ x: 0, y: 0 })
  const dragDelta = useRef({ x: 0, y: 0 })

  useEffect(() => {
    let phi = 0
    let theta = 0.3 
    
    if (!canvasRef.current) return

    const currentSize = isFocused ? 150 : 600

    const globe = createGlobe(canvasRef.current, {
      devicePixelRatio: 2,
      width: currentSize * 2, 
      height: currentSize * 2,
      phi: 0,
      theta: 0.3,
      dark: 1,
      diffuse: 1.2,
      mapSamples: 40000, // High-density dots
      mapBrightness: 8, 
      baseColor: [0.02, 0.04, 0.08], 
      markerColor: [0.1, 0.8, 0.6], // Peacock Teal
      glowColor: [0.05, 0.15, 0.15], 
      markers: isFocused && targetLat && targetLng ? [{ location: [targetLat, targetLng], size: 0.1 }] : [],
      onRender: (state) => {
        // 1. Target Lock Mode (When AI generates UI)
        if (isFocused && targetLat && targetLng) {
           const targetPhi = (targetLng * Math.PI) / 180
           const targetTheta = (targetLat * Math.PI) / 180
           phi += (targetPhi - phi) * 0.05
           theta += (targetTheta - theta) * 0.05
        } else {
           // 2. Idle Auto-Spin (Only spins if user isn't holding it)
           if (!pointerInteracting.current) {
             phi += 0.005 
           }
        }
        
        // 3. Apply manual drag physics permanently
        phi += dragDelta.current.x
        theta += dragDelta.current.y
        dragDelta.current = { x: 0, y: 0 } // Reset delta after applying
        
        state.phi = phi
        state.theta = theta
        
        // Handle resizing smoothly
        const targetSize = isFocused ? 150 : 600
        state.width = targetSize * 2
        state.height = targetSize * 2
      }
    })

    return () => globe.destroy()
  }, [isFocused, targetLat, targetLng])

  return (
    <div 
      className={`transition-all duration-1000 ease-in-out flex justify-center items-center ${isFocused ? 'w-[150px] h-[150px] opacity-80' : 'w-[600px] h-[600px] opacity-100'}`}
      onPointerDown={(e) => {
        if (isFocused) return 
        pointerInteracting.current = true
        pointerStart.current = { x: e.clientX, y: e.clientY }
        if (canvasRef.current) canvasRef.current.style.cursor = 'grabbing'
      }}
      onPointerUp={() => {
        pointerInteracting.current = false
        if (canvasRef.current) canvasRef.current.style.cursor = 'grab'
      }}
      onPointerOut={() => {
        pointerInteracting.current = false
        if (canvasRef.current) canvasRef.current.style.cursor = 'grab'
      }}
      onPointerMove={(e) => {
        if (isFocused || !pointerInteracting.current) return
        // Calculate how much the mouse moved since last frame
        dragDelta.current = {
           x: (e.clientX - pointerStart.current.x) * 0.005,
           y: (e.clientY - pointerStart.current.y) * 0.005 
        }
        // Update start position for next frame
        pointerStart.current = { x: e.clientX, y: e.clientY }
      }}
    >
      <canvas 
        ref={canvasRef} 
        style={{ width: '100%', height: '100%', cursor: isFocused ? 'default' : 'grab', contain: 'layout paint size' }} 
      />
    </div>
  )
}

// --- 🗂️ 2. THE DUMMY DATA ---
const initialJapanData = [
  {
    id: "day1", title: "Day 1: Neon Lights", date: "Oct 14", color: "bg-teal-500",
    activities: [
      { id: "a1", time: "19:00", title: "Ramen Street Tokyo", type: "food" },
      { id: "a2", time: "21:00", title: "Shibuya Crossing", type: "sightseeing" }
    ]
  },
  {
    id: "day2", title: "Day 2: Tradition", date: "Oct 15", color: "bg-emerald-500",
    activities: [
      { id: "a3", time: "09:00", title: "Senso-ji Temple", type: "sightseeing" },
      { id: "a4", time: "13:00", title: "Omakase Sushi Ginza", type: "food" }
    ]
  }
]

// --- 💻 3. MAIN APP COMPONENT ---
export default function ConstructOS() {
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [showUI, setShowUI] = useState(false)
  const [boardData, setBoardData] = useState(initialJapanData)
  
  // Tokyo Coordinates
  const targetLat = 35.6762
  const targetLng = 139.6503

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return

    setInput('')
    setIsTyping(true)

    // Simulate AI processing time
    setTimeout(() => {
      setIsTyping(false)
      setShowUI(true) 
    }, 2000)
  }

  const onDragEnd = (result: DropResult) => {
    if (!result.destination) return

    const { source, destination } = result
    const newBoard = Array.from(boardData)
    
    const sourceColIndex = newBoard.findIndex(col => col.id === source.droppableId)
    const destColIndex = newBoard.findIndex(col => col.id === destination.droppableId)
    
    const sourceCol = newBoard[sourceColIndex]
    const destCol = newBoard[destColIndex]
    
    const [movedItem] = sourceCol.activities.splice(source.index, 1)
    destCol.activities.splice(destination.index, 0, movedItem)
    
    setBoardData(newBoard)
  }

  const getIcon = (type: string) => {
    if (type === 'food') return <Utensils size={14} className="text-pink-400" />
    if (type === 'sightseeing') return <Camera size={14} className="text-emerald-400" />
    return <MapPin size={14} className="text-teal-400" />
  }

  return (
    <div className="min-h-screen bg-[#020617] font-sans flex flex-col text-slate-300 overflow-hidden relative">
      
      {/* HEADER */}
      <header className="absolute top-0 w-full p-6 z-50 flex items-center justify-between pointer-events-none">
        <h1 className="font-bold tracking-widest uppercase text-sm text-teal-50">
          Construct <span className="text-teal-500">//</span> Travel Agent
        </h1>
        <div className="flex items-center gap-2 text-xs font-mono text-teal-500 bg-teal-950/30 px-3 py-1 rounded-full border border-teal-900/50">
          <div className="w-2 h-2 rounded-full bg-teal-400 animate-pulse"></div>
          {showUI ? 'Location Locked' : 'Awaiting Destination'}
        </div>
      </header>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 flex flex-col items-center justify-center p-8 relative mt-12">
        
        {/* THE GLOBE */}
        <div className={`absolute transition-all duration-1000 ease-in-out z-0 ${showUI ? 'top-4 right-4' : 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2'}`}>
           <InteractiveGlobe isFocused={showUI} targetLat={targetLat} targetLng={targetLng} />
        </div>

        {/* THE GENERATIVE UI KANBAN BOARD */}
        {showUI && (
          <div className="w-full max-w-5xl z-10 animate-in fade-in slide-in-from-bottom-12 duration-1000 mt-16">
            <div className="mb-6">
               <h2 className="text-4xl font-black text-teal-50 tracking-tighter uppercase drop-shadow-lg">Tokyo, Japan 🇯🇵</h2>
               <p className="text-teal-500 font-mono text-sm mt-1">Interactive Itinerary • Drag cards to adjust</p>
            </div>

            <DragDropContext onDragEnd={onDragEnd}>
              <div className="flex gap-6 overflow-x-auto pb-8 snap-x">
                {boardData.map((day) => (
                  <Droppable droppableId={day.id} key={day.id}>
                    {(provided) => (
                      <div 
                        {...provided.droppableProps} 
                        ref={provided.innerRef}
                        className="min-w-[320px] flex-1 bg-[#0f172a]/80 backdrop-blur-md rounded-2xl p-4 border border-teal-900/50 flex flex-col shadow-2xl"
                      >
                        <div className="flex items-center gap-2 mb-4 px-2">
                          <div className={`w-3 h-3 rounded-full ${day.color}`}></div>
                          <h3 className="font-bold text-lg text-teal-100 uppercase tracking-wider">{day.title}</h3>
                        </div>

                        <div className="flex flex-col gap-3 min-h-[150px]">
                          {day.activities.map((activity, index) => (
                            <Draggable key={activity.id} draggableId={activity.id} index={index}>
                              {(provided, snapshot) => (
                                <div
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  className={`bg-[#020617] rounded-xl border border-teal-900/50 overflow-hidden group transition-all
                                    ${snapshot.isDragging ? 'shadow-[0_0_30px_rgba(20,184,166,0.3)] border-teal-500 scale-105 rotate-2' : 'hover:border-teal-700 hover:-translate-y-1'}`}
                                >
                                  {/* AI GENERATED IMAGE (Pollinations) */}
                                  <div className="h-24 w-full relative bg-slate-900">
                                    <img 
                                      src={`https://image.pollinations.ai/prompt/${encodeURIComponent(activity.title + " anime aesthetic cinematic lighting")}?width=400&height=200&nologo=true`}
                                      className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                                      alt={activity.title}
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-[#020617] to-transparent"></div>
                                  </div>

                                  <div className="p-4 relative">
                                    <div className="absolute top-2 right-2 cursor-grab active:cursor-grabbing text-teal-700 hover:text-teal-400 p-1" {...provided.dragHandleProps}>
                                       <GripVertical size={16} />
                                    </div>
                                    <div className="flex items-center gap-2 mb-1">
                                      {getIcon(activity.type)}
                                      <h4 className="font-bold text-teal-50">{activity.title}</h4>
                                    </div>
                                    <div className="inline-flex items-center gap-1 text-[10px] font-mono text-teal-500 bg-teal-950/40 px-2 py-1 rounded border border-teal-900/50 mt-2">
                                      <Clock size={10} /> {activity.time}
                                    </div>
                                  </div>
                                </div>
                              )}
                            </Draggable>
                          ))}
                          {provided.placeholder}
                        </div>
                      </div>
                    )}
                  </Droppable>
                ))}
              </div>
            </DragDropContext>
          </div>
        )}
      </main>

      {/* CHAT INPUT AREA */}
      <div className="p-6 bg-transparent relative z-50">
        <div className="max-w-2xl mx-auto relative">
          {isTyping && (
             <div className="absolute -top-8 left-4 flex items-center gap-2 text-teal-400 font-mono text-xs animate-pulse bg-[#020617]/80 px-3 py-1 rounded-full border border-teal-900/50">
               <Sparkles size={12} /> Agent is generating interface and acquiring visuals...
             </div>
          )}
          <form onSubmit={handleSendMessage} className="relative flex items-center">
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="E.g., 'Plan a 2-day trip to Tokyo...'"
              className="w-full bg-[#0f172a]/80 backdrop-blur-md border border-teal-900 focus:border-teal-500 rounded-2xl py-4 pl-6 pr-14 outline-none text-teal-50 placeholder:text-teal-900/50 transition-all shadow-[0_0_30px_rgba(20,184,166,0.05)] text-lg"
            />
            <button 
              type="submit" disabled={!input.trim() || isTyping}
              className="absolute right-2 p-3 bg-teal-500 hover:bg-teal-400 text-[#020617] rounded-xl transition-all disabled:opacity-50 disabled:scale-95 hover:scale-105"
            >
              <Send size={20} className={isTyping ? "animate-bounce" : ""} />
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}