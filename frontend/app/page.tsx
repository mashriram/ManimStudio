'use client';
import React, { useRef, useState } from 'react';
import Canvas, { CanvasHandle } from '@/components/Canvas';
import PresentationMode from '@/components/PresentationMode';
import { Toolbar } from '@/components/Toolbar';
import { PropertiesPanel } from '@/components/PropertiesPanel';
import { uploadImage, renderProject } from '@/lib/api';
import { useStore } from '@/store/useStore';
import { Plus, Video, MonitorPlay, Save, Upload, Loader2, Trash2 } from 'lucide-react';

export default function ManimStudioPage() {
  const canvasRef = useRef<CanvasHandle>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const jsonInputRef = useRef<HTMLInputElement>(null);
  const [showPresentation, setShowPresentation] = useState(false);
  const { slides, currentSlideIndex, addSlide, selectSlide, deleteSlide, setSlideVideo, setGlobalRendering, isGlobalRendering } = useStore();

  const handleAction = (type: string, opts?: any) => {
      if (type === 'rect') canvasRef.current?.addRect();
      if (type === 'circle') canvasRef.current?.addCircle();
      if (type === 'text') canvasRef.current?.addText();
      if (type === 'heading') canvasRef.current?.addHeading();
      if (type === 'bullet') canvasRef.current?.addBullet();
      if (type === 'table') canvasRef.current?.addTable(2,2);
      if (type === 'arrow') canvasRef.current?.addArrow();
      if (type === 'double-arrow') canvasRef.current?.addDoubleArrow();
      if (type === 'curved-arrow') canvasRef.current?.addCurvedArrow();
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
          const url = await uploadImage(file);
          canvasRef.current?.addImage(url);
      } catch (err) { alert("Upload Failed"); }
      if(fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleRender = async () => {
      setGlobalRendering(true);
      try {
          const results = await renderProject(slides);
          results.forEach((s: any) => setSlideVideo(s.slideId, s.videoUrl, s.jsonUrl));
          alert("Rendered!");
      } catch (e: any) {
          alert("Render Failed");
      } finally {
          setGlobalRendering(false);
      }
  };

  const saveProject = () => {
      const blob = new Blob([JSON.stringify(slides)], {type: "application/json"});
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = "project.json"; a.click();
  };

  const loadProject = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const r = new FileReader();
      r.onload = (ev) => useStore.setState({ slides: JSON.parse(ev.target?.result as string), currentSlideIndex: 0 });
      r.readAsText(file);
  };

  return (
    <div className="h-screen w-screen bg-gray-950 text-gray-100 flex flex-col font-sans overflow-hidden">
      {/* HEADER */}
      <header className="h-14 bg-gray-900 border-b border-gray-800 flex items-center justify-between px-4 shrink-0">
         <div className="font-bold text-lg">Manim Studio</div>
         
         <Toolbar 
            onAdd={handleAction} 
            onDelete={() => canvasRef.current?.deleteSelected()}
            onAlign={(a) => canvasRef.current?.setTextAlign(a)}
            onUpload={() => fileInputRef.current?.click()}
         />
         
         <div className="flex gap-2">
             <input type="file" ref={jsonInputRef} hidden accept=".json" onChange={loadProject}/>
             <button onClick={() => jsonInputRef.current?.click()} className="p-2 hover:bg-gray-800 rounded"><Upload size={18}/></button>
             <button onClick={saveProject} className="p-2 hover:bg-gray-800 rounded"><Save size={18}/></button>
             <div className="w-px h-6 bg-gray-700 mx-1"></div>
             <button onClick={handleRender} disabled={isGlobalRendering} className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 rounded text-sm flex gap-2">
                 {isGlobalRendering ? <Loader2 className="animate-spin" size={16}/> : <Video size={16}/>} Render
             </button>
             <button onClick={() => setShowPresentation(true)} className="px-3 py-1.5 bg-green-600 hover:bg-green-500 rounded text-sm flex gap-2">
                 <MonitorPlay size={16}/> Present
             </button>
         </div>
      </header>

      {/* BODY */}
      <div className="flex-1 flex overflow-hidden">
          {/* SLIDES LIST */}
          <div className="w-48 bg-gray-900 border-r border-gray-800 flex flex-col p-2 gap-2 overflow-y-auto">
              {slides.map((s, i) => (
                  <div key={s.id} onClick={() => useStore.getState().selectSlide(i)} className={`p-2 border rounded cursor-pointer ${currentSlideIndex === i ? 'border-blue-500 bg-gray-800' : 'border-gray-700'}`}>
                      <div className="text-xs mb-1">Slide {i+1}</div>
                      <div className="aspect-video bg-black/50 rounded flex items-center justify-center text-xs text-gray-500">
                          {s.objects.length} Objects {s.videoUrl && <span className="text-green-500 ml-1">●</span>}
                      </div>
                  </div>
              ))}
              <button onClick={addSlide} className="p-2 border border-dashed border-gray-700 rounded hover:bg-gray-800 text-xs flex justify-center items-center gap-1"><Plus size={14}/> Add Slide</button>
          </div>

          {/* CANVAS */}
          <div className="flex-1 bg-gray-950 relative flex items-center justify-center overflow-auto p-8">
              <Canvas ref={canvasRef} />
              <input type="file" ref={fileInputRef} hidden accept="image/*" onChange={handleImageUpload}/>
          </div>

          {/* PROPERTIES */}
          <PropertiesPanel />
      </div>

      {showPresentation && <PresentationMode onClose={() => setShowPresentation(false)} />}
    </div>
  );
}