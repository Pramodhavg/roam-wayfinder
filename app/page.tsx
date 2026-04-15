'use client'

import React, { useState, useEffect, useRef } from 'react'
import { Send, Sparkles, MapPin, Clock, Camera, Utensils, GripVertical, ChevronDown } from 'lucide-react'
import createGlobe from 'cobe'
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd'

// --- 🌍 1. THE 3D PARTICLE GLOBE (OPTIMIZED) ---
const InteractiveGlobe = React.memo(function InteractiveGlobe({ targetLat, targetLng, isFocused, isTyping }: { targetLat?: number, targetLng?: number, isFocused: boolean, isTyping: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pointerInteracting = useRef<boolean>(false)
  const pointerStart = useRef({ x: 0, y: 0 })
  const dragDelta = useRef({ x: 0, y: 0 })

  useEffect(() => {
    let phi = 0
    let theta = 0.3 
    if (!canvasRef.current) return
    
    const globe = createGlobe(canvasRef.current, {
      devicePixelRatio: 2,
      width: 1200, 
      height: 1200,
      phi: 0, theta: 0.3,
      dark: 1, diffuse: 1.2,
      // 🟢 FIX: Reduced mapSamples from 40000 to 12000 to eliminate buffering and lag
      mapSamples: 12000, 
      mapBrightness: 8, 
      baseColor: [0.02, 0.04, 0.08], 
      markerColor: [0.1, 0.8, 0.6], 
      glowColor: [0.05, 0.15, 0.15], 
      markers: isFocused && targetLat && targetLng ? [{ location: [targetLat, targetLng], size: 0.15 }] : [],
      onRender: (state) => {
        if (isTyping) {
           phi += 0.025 
        } else if (isFocused && targetLat && targetLng) {
           const targetTheta = (targetLat * Math.PI) / 180
           theta += (targetTheta - theta) * 0.05
           phi += 0.004 
        } else {
           // 🟢 FIX: Tripled the idle rotation speed from 0.005 to 0.015 so it spins faster
           if (!pointerInteracting.current) phi += 0.015 
        }
        phi += dragDelta.current.x
        theta += dragDelta.current.y
        dragDelta.current = { x: 0, y: 0 } 
        state.phi = phi
        state.theta = theta
      }
    })
    return () => globe.destroy()
  }, [isFocused, targetLat, targetLng, isTyping])

  return (
    <div 
      className={`transition-all duration-2000 ease-in-out flex justify-center items-center ${isTyping ? 'scale-[5.0] blur-xl opacity-0' : 'scale-100 opacity-100'}`}
      style={{ 
        width: isFocused && !isTyping ? '140px' : '600px', 
        height: isFocused && !isTyping ? '140px' : '600px',
      }}
      onPointerDown={(e) => {
        pointerInteracting.current = true
        pointerStart.current = { x: e.clientX, y: e.clientY }
        if (canvasRef.current) canvasRef.current.style.cursor = 'grabbing'
      }}
      onPointerUp={() => { pointerInteracting.current = false; if (canvasRef.current) canvasRef.current.style.cursor = 'grab' }}
      onPointerOut={() => { pointerInteracting.current = false; if (canvasRef.current) canvasRef.current.style.cursor = 'grab' }}
      onPointerMove={(e) => {
        if (!pointerInteracting.current) return
        dragDelta.current = { x: (e.clientX - pointerStart.current.x) * 0.005, y: (e.clientY - pointerStart.current.y) * 0.005 }
        pointerStart.current = { x: e.clientX, y: e.clientY }
      }}
    >
      <canvas ref={canvasRef} style={{ width: '100%', height: '100%', cursor: 'grab', contain: 'layout paint size' }} />
    </div>
  )
})

// --- 💻 2. MAIN APP COMPONENT ---
export default function ConstructOS() {
  const videoRef = useRef<HTMLVideoElement>(null)

  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [showUI, setShowUI] = useState(false)
  
  const [boardData, setBoardData] = useState<any[]>([])
  const [destinationName, setDestinationName] = useState('')
  const [targetLat, setTargetLat] = useState<number | undefined>(undefined)
  const [targetLng, setTargetLng] = useState<number | undefined>(undefined)
  const [expandedCard, setExpandedCard] = useState<string | null>(null)
  
  const [whatsappText, setWhatsappText] = useState<string>('') 

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return

    const promptText = input
    setInput('')
    setIsTyping(true)
    setShowUI(false) 

    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play();
    }

    try {
      const n8nWebhookUrl = 'https://aiagent61999.app.n8n.cloud/webhook/roam-generate' 
      
      const response = await fetch(n8nWebhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: promptText })
      })

      if (!response.ok) throw new Error("Backend connection failed")
      const data = await response.json()

      setDestinationName(data.destination)
      setTargetLat(data.targetLat)
      setTargetLng(data.targetLng)
      setBoardData(data.days)
      setWhatsappText(data.whatsappPayload) 
      setShowUI(true) 
      setExpandedCard(null) 

    } catch (error) {
      console.error(error)
      alert("Error connecting to ROAM AI.")
    } finally {
      setIsTyping(false)
    }
  }

  const toggleCard = (uniqueId: string) => {
    setExpandedCard(prev => prev === uniqueId ? null : uniqueId)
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

  const shareToWhatsApp = () => {
    if (!whatsappText) return;
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(whatsappText)}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <div className="min-h-screen bg-[#020617] font-sans text-slate-300 relative overflow-hidden">
      
      <div className={`fixed inset-0 z-30 pointer-events-none transition-opacity duration-2000 ease-in-out ${isTyping ? 'opacity-100' : 'opacity-0'}`}>
        <video 
          ref={videoRef} autoPlay loop muted playsInline preload="auto"
          className="w-full h-full object-cover opacity-80"
          src="/cinematic-loading.mp4" 
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#020617]/90 via-transparent to-[#020617]/90"></div>
      </div>

      <div 
        className="fixed pointer-events-auto transition-all duration-1000 ease-in-out"
        style={{
          zIndex: 100,
          top: showUI && !isTyping ? '72px' : '45%',
          right: showUI && !isTyping ? '24px' : '50%',
          transform: showUI && !isTyping ? 'translate(0%, 0%)' : 'translate(50%, -50%)',
        }}
      >
         <InteractiveGlobe isFocused={showUI} targetLat={targetLat} targetLng={targetLng} isTyping={isTyping} />
      </div>

      <header className="fixed top-0 w-full p-6 z-50 flex items-center justify-between pointer-events-none bg-gradient-to-b from-[#020617] to-transparent">
        <h1 className="flex items-baseline gap-4 select-none">
          <span className="font-light tracking-[0.35em] text-2xl text-teal-50 uppercase drop-shadow-[0_0_15px_rgba(20,184,166,0.3)]">ROAM</span>
          <span className="font-normal tracking-[0.3em] text-sm text-teal-500/80 uppercase">Wayfinder</span>
        </h1>
        
        <div className="flex items-center gap-2 pointer-events-auto">
          {showUI && (
            <button 
              onClick={shareToWhatsApp}
              className="flex items-center gap-1.5 bg-[#25D366] hover:bg-[#1ebd5a] text-white text-xs px-3 py-1.5 rounded-full font-bold transition-all hover:scale-105 shadow-md"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
              </svg>
              Share
            </button>
          )}
          <div className="flex items-center gap-2 text-xs font-mono text-teal-500 bg-teal-950/30 px-3 py-1 rounded-full border border-teal-900/50">
            <div className="w-2 h-2 rounded-full bg-teal-400 animate-pulse"></div>
            {showUI ? 'Location Locked' : 'Awaiting Destination'}
          </div>
        </div>
      </header>

      <main className="flex flex-col items-center justify-start min-h-screen pt-32 px-8 pb-32 relative z-10">
        {showUI && !isTyping && (
          <div className="w-full max-w-[1400px] animate-in fade-in slide-in-from-bottom-12 duration-1000">
            
            <div className="mb-8 w-full flex flex-col md:flex-row justify-between items-end gap-4">
               <div>
                 <h2 className="text-4xl font-black text-teal-50 tracking-tighter uppercase drop-shadow-lg">{destinationName}</h2>
                 <p className="text-teal-500 font-mono text-sm mt-1">Interactive Itinerary • Click cards to expand details</p>
               </div>
            </div>

            <DragDropContext onDragEnd={onDragEnd}>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 items-start">
                {boardData?.map((day: any) => (
                  <Droppable droppableId={day.id} key={day.id}>
                    {(provided) => (
                      <div {...provided.droppableProps} ref={provided.innerRef} className="bg-[#0f172a]/80 backdrop-blur-md rounded-2xl p-4 border border-teal-900/50 flex flex-col shadow-2xl min-h-[500px]">
                        <div className="flex items-center gap-2 mb-4 px-2">
                          <div className={`w-3 h-3 rounded-full ${day.color}`}></div>
                          <h3 className="font-bold text-lg text-teal-100 uppercase tracking-wider">{day.title}</h3>
                        </div>

                        <div className="flex flex-col gap-3 h-full">
                          {day.activities?.map((activity: any, index: number) => {
                            const uniqueId = `${day.id}-${activity.id}`; 
                            const cleanCityName = destinationName ? destinationName.split(',')[0].trim() : 'city';
                            
                            return (
                            <Draggable key={uniqueId} draggableId={activity.id} index={index}>
                              {(provided, snapshot) => (
                                <div 
                                  ref={provided.innerRef} 
                                  {...provided.draggableProps} 
                                  onClick={() => toggleCard(uniqueId)}
                                  className={`bg-[#020617] rounded-xl border border-teal-900/50 overflow-hidden group transition-all duration-300 cursor-pointer focus:outline-none outline-none
                                    ${snapshot.isDragging ? 'shadow-[0_0_30px_rgba(20,184,166,0.3)] border-teal-500 scale-105 rotate-2' : 'hover:border-teal-700 hover:-translate-y-1'}`}
                                >
                                  <div className="h-32 w-full relative bg-slate-900">
                                    <img 
                                      src={`/api/place-image?query=${encodeURIComponent(activity.title + ' ' + cleanCityName)}`} 
                                      className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-500 block" 
                                      alt={activity.title} loading="lazy" data-attempts="0"
                                      onError={(e) => {
                                        const target = e.currentTarget;
                                        const attempts = parseInt(target.getAttribute('data-attempts') || '0', 10);
                                        if (attempts === 0) {
                                          target.setAttribute('data-attempts', '1');
                                          target.src = `https://image.pollinations.ai/prompt/${encodeURIComponent(activity.title + ' ' + cleanCityName + ' travel photography')}?width=400&height=200&nologo=true&seed=${uniqueId}`;
                                        } else if (attempts === 1) {
                                          target.setAttribute('data-attempts', '2');
                                          target.src = `https://picsum.photos/seed/${uniqueId}/400/200`;
                                        }
                                      }}
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-[#020617] via-[#020617]/40 to-transparent"></div>
                                    <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-md px-2 py-1 rounded border border-white/10 flex items-center gap-1">
                                       {getIcon(activity.type)}
                                    </div>
                                    <div className="absolute top-2 right-2 cursor-grab active:cursor-grabbing text-white drop-shadow-md p-1 bg-black/30 rounded backdrop-blur-sm hover:bg-teal-500 transition-colors" {...provided.dragHandleProps} onClick={(e) => e.stopPropagation()}>
                                       <GripVertical size={16} />
                                    </div>
                                  </div>

                                  <div className="p-4 relative">
                                    <div className="flex items-start justify-between gap-2 mb-1">
                                      <h4 className="font-bold text-teal-50 leading-tight">{activity.title}</h4>
                                      <ChevronDown size={16} className={`text-teal-600 transition-transform duration-300 shrink-0 ${expandedCard === uniqueId ? 'rotate-180 text-teal-400' : ''}`} />
                                    </div>
                                    <div className="inline-flex items-center gap-1 text-[10px] font-mono text-teal-500 bg-teal-950/40 px-2 py-1 rounded border border-teal-900/50 mt-1">
                                      <Clock size={10} /> {activity.time}
                                    </div>
                                    <div className={`grid transition-all duration-300 ease-in-out ${expandedCard === uniqueId ? 'grid-rows-[1fr] opacity-100 mt-3' : 'grid-rows-[0fr] opacity-0 mt-0'}`}>
                                       <div className="overflow-hidden">
                                         <p className="text-xs text-slate-400 leading-relaxed border-t border-teal-900/50 pt-3">
                                            {activity.description || "A wonderful place to explore and experience the local culture."}
                                         </p>
                                       </div>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </Draggable>
                          )})}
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

      <div className="fixed bottom-0 w-full p-6 bg-gradient-to-t from-[#020617] via-[#020617] to-transparent z-50">
        <div className="max-w-3xl mx-auto relative">
          {isTyping && (
             <div className="absolute -top-10 left-4 flex items-center gap-2 text-teal-400 font-mono text-xs animate-pulse bg-[#020617]/90 backdrop-blur px-3 py-1 rounded-full border border-teal-900/50 shadow-lg z-40">
               <Sparkles size={12} /> Agent is synthesizing spatial data and acquiring visuals...
             </div>
          )}
          <form onSubmit={handleSendMessage} className="relative flex items-center z-40">
            <input type="text" value={input} onChange={(e) => setInput(e.target.value)} placeholder="E.g., 'Plan a 4-day tech tour in Tokyo...'" className="w-full bg-[#0f172a]/90 backdrop-blur-xl border border-teal-900 focus:border-teal-500 rounded-2xl py-5 pl-6 pr-14 outline-none text-teal-50 placeholder:text-teal-900/50 transition-all shadow-[0_0_40px_rgba(20,184,166,0.1)] text-lg" />
            <button type="submit" disabled={!input.trim() || isTyping} className="absolute right-3 p-3 bg-teal-500 hover:bg-teal-400 text-[#020617] rounded-xl transition-all disabled:opacity-50 disabled:scale-95 hover:scale-105 shadow-lg">
              <Send size={20} className={isTyping ? "animate-bounce" : ""} />
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}