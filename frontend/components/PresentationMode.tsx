'use client';
import { useState, useEffect, useRef } from 'react';
import { useStore } from '@/store/useStore';
import { X, ChevronRight, ChevronLeft, Maximize, Minimize, AlertCircle, Play } from 'lucide-react';
import axios from 'axios';

export default function PresentationMode({ onClose }: { onClose: () => void }) {
  const { slides } = useStore();
  const [slideIndex, setSlideIndex] = useState(0);
  const [sections, setSections] = useState<any[]>([]);
  const [currentSectionIdx, setCurrentSectionIdx] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [debug, setDebug] = useState("");
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const currentSlide = slides[slideIndex];

  // 1. Load Timeline
  useEffect(() => {
    if (!currentSlide?.jsonUrl) {
        setDebug("No JSON URL found. Continuous play.");
        setSections([]);
        return;
    }
    
    axios.get(currentSlide.jsonUrl)
      .then(res => {
        let cumulative = 0;
        const valid = res.data.filter((s:any) => s.name !== 'default');
        const parsed = valid.map((sec: any) => {
            const start = cumulative;
            cumulative += sec.duration;
            return { ...sec, startTime: start, endTime: cumulative };
        });
        setSections(parsed);
        setCurrentSectionIdx(0);
        setDebug("");
      })
      .catch(e => setDebug("Error loading timeline: " + e.message));
  }, [slideIndex]);

  // 2. Pause Logic
  useEffect(() => {
      const video = videoRef.current;
      if (!video || sections.length === 0) return;

      const handleTime = () => {
          if (currentSectionIdx >= sections.length) return;
          const target = sections[currentSectionIdx];
          
          if (video.currentTime >= target.endTime - 0.05) {
              video.pause();
              // Prevent jitter by setting exact time if very close
              if (video.currentTime > target.endTime) video.currentTime = target.endTime;
          }
      };

      video.addEventListener('timeupdate', handleTime);
      return () => video.removeEventListener('timeupdate', handleTime);
  }, [sections, currentSectionIdx]);

  const next = () => {
      if (currentSectionIdx < sections.length - 1) {
          setCurrentSectionIdx(p => p + 1);
          videoRef.current?.play();
      } else if (slideIndex < slides.length - 1) {
          setSlideIndex(p => p + 1);
      }
  };

  const prev = () => {
      if (currentSectionIdx > 0) {
          setCurrentSectionIdx(p => p - 1);
          if(videoRef.current) {
              videoRef.current.currentTime = sections[currentSectionIdx-1].startTime;
              videoRef.current.play();
          }
      } else if (slideIndex > 0) {
          setSlideIndex(p => p - 1);
      }
  };

  const toggleFs = () => {
      if(!document.fullscreenElement) {
          containerRef.current?.requestFullscreen();
          setIsFullscreen(true);
      } else {
          document.exitFullscreen();
          setIsFullscreen(false);
      }
  };

  return (
    <div ref={containerRef} className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center outline-none" tabIndex={0} onKeyDown={e => {if(e.key==='ArrowRight'||e.key===' ')next(); if(e.key==='ArrowLeft')prev(); if(e.key==='Escape')onClose();}}>
        {currentSlide?.videoUrl ? (
            <video 
                ref={videoRef} 
                src={currentSlide.videoUrl} 
                className="w-full h-full object-contain" 
                autoPlay 
                playsInline 
                onClick={next}
                onError={() => setDebug("Error loading video file")}
            />
        ) : (
            <div className="text-white text-xl">Not Rendered</div>
        )}

        {debug && (
            <div className="absolute top-4 left-4 bg-red-900/90 text-white p-3 rounded flex items-center gap-2 text-sm z-50">
                <AlertCircle size={16}/> {debug}
            </div>
        )}

        <div className="absolute bottom-6 flex gap-6 bg-gray-900/80 px-6 py-3 rounded-full text-white backdrop-blur hover:opacity-100 opacity-0 transition-opacity">
            <button onClick={prev}><ChevronLeft size={28}/></button>
            <div className="flex flex-col items-center justify-center min-w-[100px]">
                <span className="font-bold text-sm">Slide {slideIndex+1}/{slides.length}</span>
                {sections.length > 0 && <span className="text-[10px] text-gray-400">Step {currentSectionIdx+1}/{sections.length}</span>}
            </div>
            <button onClick={next}><ChevronRight size={28}/></button>
            <div className="w-px h-6 bg-gray-700 mx-2"></div>
            <button onClick={() => videoRef.current?.play()} title="Force Play"><Play size={20}/></button>
            <button onClick={toggleFs}>{isFullscreen?<Minimize/>:<Maximize/>}</button>
            <button onClick={onClose}><X/></button>
        </div>
    </div>
  );
}