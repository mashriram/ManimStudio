'use client';
import React, { useImperativeHandle, forwardRef, useRef } from 'react';
import { useFabric } from '@/hooks/useFabric';

export interface CanvasHandle {
  addRect: () => void;
  addCircle: () => void;
  addHeading: () => void;
  addText: () => void;
  addBullet: () => void;
  addImage: (url: string) => void;
  addTable: (r: number, c: number) => void;
  addArrow: () => void;
  addDoubleArrow: () => void;
  addCurvedArrow: () => void;
  deleteSelected: () => void;
  setTextAlign: (align: string) => void;
}

const Canvas = forwardRef<CanvasHandle>((props, ref) => {
  const canvasEl = useRef<HTMLCanvasElement>(null);
  
  // Use the hook
  const { 
    addRect, addCircle, addHeading, addText, addBullet,
    addImage, addTable, 
    addArrow, addDoubleArrow, addCurvedArrow,
    deleteSelected, setTextAlign
  } = useFabric(canvasEl);

  // Expose methods
  useImperativeHandle(ref, () => ({
    addRect, addCircle, addHeading, addText, addBullet,
    addImage, addTable, 
    addArrow, addDoubleArrow, addCurvedArrow,
    deleteSelected, setTextAlign
  }));

  return (
    <div className="border border-gray-700 shadow-2xl relative w-[800px] h-[450px]">
      <canvas ref={canvasEl} />
    </div>
  );
});

Canvas.displayName = 'Canvas';
export default Canvas;