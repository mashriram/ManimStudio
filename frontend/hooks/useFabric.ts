import { useEffect, useRef, useState } from 'react';
import * as  fabric  from 'fabric';
import { useStore, ManimObject } from '@/store/useStore';
import { v4 as uuidv4 } from 'uuid';

export const useFabric = (canvasRef: React.RefObject<HTMLCanvasElement>) => {
  const fabricRef = useRef<fabric.Canvas | null>(null);
  const disableSync = useRef(false);
  const { updateSlideObjects, setActiveObject, activeObjectId, version, undo, redo } = useStore();
  const clipboard = useRef<any>(null);

  // 1. HELPER: Draw Table Visuals
  const createTableGroup = (obj: any) => {
      // DEFAULT DATA IF MISSING
      const data = obj.tableData || [['A', 'B'], ['C', 'D']];
      const rows = data.length;
      const cols = data[0].length;
      
      const width = obj.width || 300;
      const height = obj.height || 150;
      const cellW = width / cols;
      const cellH = height / rows;
      
      const parts: any[] = [];

      // Background
      parts.push(new fabric.Rect({
          width, height, fill: '#1e293b', stroke: '#94a3b8', strokeWidth: 2,
          originX: 'center', originY: 'center'
      }));

      // Start position (relative to center)
      const startX = -width / 2;
      const startY = -height / 2;

      for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
              const cellX = startX + c * cellW;
              const cellY = startY + r * cellH;
              
              // Text Value
              const val = (data[r][c] || "").toString();
              const text = new fabric.Text(val, {
                  fontSize: 16, fill: '#ffffff', fontFamily: 'Arial',
                  originX: 'center', originY: 'center',
                  left: cellX + cellW / 2, top: cellY + cellH / 2
              });
              
              // Borders
              const border = new fabric.Rect({
                  left: cellX, top: cellY, width: cellW, height: cellH,
                  fill: 'transparent', stroke: '#475569', strokeWidth: 1
              });

              parts.push(border);
              parts.push(text);
          }
      }

      const group = new fabric.Group(parts, {
          left: obj.left, top: obj.top,
          width, height,
          scaleX: obj.scaleX || 1, scaleY: obj.scaleY || 1,
          angle: obj.angle || 0,
          originX: 'center', originY: 'center', centeredRotation: true
      });

      return group;
  };

  // ... (createFabricObject function logic same as previous, keep it) ...
  const createFabricObject = (obj: ManimObject) => {
    // ... [Copy createFabricObject from previous turn, ensuring createTableGroup is called]
    const common = { 
        left: obj.left, top: obj.top, width: obj.width, height: obj.height, 
        scaleX: obj.scaleX, scaleY: obj.scaleY, angle: obj.angle, 
        fill: obj.fill, stroke: obj.stroke, strokeWidth: obj.strokeWidth, 
        originX: 'center', originY: 'center', centeredRotation: true 
    };

    let fObj;
    if (obj.type === 'rect') fObj = new fabric.Rect(common);
    else if (obj.type === 'circle') fObj = new fabric.Circle({ ...common, radius: obj.width / 2 });
    
    // TABLE
    else if (obj.type === 'table') fObj = createTableGroup(obj); 
    
    // ... other types (text, arrows, images) ...
    else if (['textbox', 'heading', 'bullet'].includes(obj.type)) {
        fObj = new fabric.Textbox(obj.text || '', { 
            ...common, fontSize: obj.fontSize, fontFamily: obj.fontFamily, 
            textAlign: obj.textAlign, fill: obj.fill 
        });
    }
    else if (obj.type === 'image' && obj.src) {
        fabric.Image.fromURL(obj.src, (img) => {
            if(!img || !fabricRef.current) return;
            img.set(common);
            // @ts-ignore
            img.id = obj.id; img.manimType = 'image'; img.src = obj.src; img.animationType = obj.animationType; img.duration = obj.duration;
            fabricRef.current.add(img);
        }, { crossOrigin: 'anonymous' });
        return null; 
    }
    else {
        const path = obj.type === 'curved-arrow' 
            ? 'M 0 10 Q 50 -20 100 10 M 90 0 L 100 10 L 88 15' 
            : 'M 0 0 L 100 0 M 90 -10 L 100 0 L 90 10';
        fObj = new fabric.Path(path, { ...common, fill: '', strokeWidth: 4 });
    }

    if(fObj) {
        // @ts-ignore
        fObj.id = obj.id; fObj.manimType = obj.type; fObj.tableData = obj.tableData;
        // @ts-ignore
        fObj.animationType = obj.animationType; fObj.duration = obj.duration; fObj.isBullet = obj.isBullet;
    }
    return fObj;
  };

  // ... (useEffect INIT and SYNC logic same as previous) ...
  useEffect(() => {
    if (!canvasRef.current || fabricRef.current) return;
    const canvas = new fabric.Canvas(canvasRef.current, { height: 450, width: 800, backgroundColor: '#1a1a1a', selection: true });
    fabricRef.current = canvas;

    const saveState = () => {
        disableSync.current = true;
        const objects = canvas.getObjects().map((obj: any) => ({
          id: obj.id, type: obj.manimType || 'rect',
          left: obj.left, top: obj.top, width: obj.getScaledWidth(), height: obj.getScaledHeight(),
          scaleX: obj.scaleX, scaleY: obj.scaleY, angle: obj.angle,
          fill: obj.fill, stroke: obj.stroke, strokeWidth: obj.strokeWidth,
          text: obj.text, fontSize: obj.fontSize, fontFamily: obj.fontFamily, textAlign: obj.textAlign,
          tableData: obj.tableData, src: obj.src, isBullet: obj.isBullet,
          animationType: obj.animationType || 'Create', duration: obj.duration || 1.0
        })) as ManimObject[];
        
        useStore.getState().updateSlideObjects(objects, true);
        setTimeout(() => { disableSync.current = false; }, 100);
    };

    canvas.on('object:modified', saveState);
    canvas.on('selection:created', (e: any) => setActiveObject(e.selected?.[0]?.id));
    canvas.on('selection:updated', (e: any) => setActiveObject(e.selected?.[0]?.id));
    canvas.on('selection:cleared', () => setActiveObject(null));
    
    // ... Keydown handlers ...
    return () => { canvas.dispose(); fabricRef.current = null; };
  }, []);

  useEffect(() => {
    if (!fabricRef.current || disableSync.current) return;
    const canvas = fabricRef.current;
    if (canvas.getActiveObject()?.isMoving) return;

    disableSync.current = true;
    canvas.clear();
      canvas.set('background: #1a1a1a',);
      canvas.renderAll.bind(canvas)
    const currentObjects = useStore.getState().slides[useStore.getState().currentSlideIndex].objects;
    currentObjects.forEach(obj => { const fObj = createFabricObject(obj); if (fObj) canvas.add(fObj); });
    canvas.requestRenderAll();
    setTimeout(() => { disableSync.current = false; }, 100);
  }, [version, useStore.getState().currentSlideIndex]);

  // EXPOSED METHODS
  const centerOpts = () => ({ left: 400, top: 225, originX: 'center', originY: 'center' });
  const add = (obj: any, type: string) => {
      if(!fabricRef.current) return;
      obj.id = uuidv4(); obj.manimType = type; obj.animationType = 'Create'; obj.duration = 1.0;
      fabricRef.current.add(obj); fabricRef.current.setActiveObject(obj); fabricRef.current.fire('object:modified');
  };

  return {
    fabricRef,
    // ... other add methods ...
    addRect: () => add(new fabric.Rect({ width: 100, height: 100, fill: '#3b82f6', ...centerOpts() }), 'rect'),
    addCircle: () => add(new fabric.Circle({ radius: 50, fill: '#ef4444', ...centerOpts() }), 'circle'),
    addText: () => add(new fabric.Textbox('Text', { fontSize: 32, fill: '#fff', ...centerOpts() }), 'textbox'),
    addHeading: () => add(new fabric.Textbox('Heading', { fontSize: 48, fontWeight:'bold', fill: '#fff', ...centerOpts() }), 'heading'),
    addBullet: () => { const t = new fabric.Textbox('• Item', { fontSize: 32, fill: '#fff', ...centerOpts() }); (t as any).isBullet = true; add(t, 'bullet'); },
    addImage: (url: string) => {
        fabric.Image.fromURL(url, (img) => {
            if(!img) return;
            img.set({ ...centerOpts() }); img.scaleToWidth(300); (img as any).src = url; add(img, 'image');
        }, { crossOrigin: 'anonymous' });
    },
    
    // ADD TABLE: Ensure we create a default data set!
    addTable: (r: number, c: number) => {
        const tableData = Array.from({length:r}, () => Array(c).fill("-"));
        const mock = { 
            width: c*100, height: r*50, 
            left: 400, top: 225, 
            scaleX: 1, scaleY: 1, angle: 0, 
            tableData: tableData 
        };
        const group = createTableGroup(mock);
        add(group, 'table');
    },
    
    // ... arrows ...
    addArrow: () => add(new fabric.Path('M 0 0 L 100 0 M 90 -10 L 100 0 L 90 10', { stroke: '#10b981', strokeWidth: 4, fill: '', ...centerOpts() }), 'arrow'),
    addDoubleArrow: () => add(new fabric.Path('M 10 10 L 0 0 L 10 -10 M 0 0 L 100 0 M 90 -10 L 100 0 L 90 10', { stroke: '#f59e0b', strokeWidth: 4, fill: '', ...centerOpts() }), 'double-arrow'),
    addCurvedArrow: () => add(new fabric.Path('M 0 10 Q 50 -20 100 10 M 90 0 L 100 10 L 88 15', { stroke: '#8b5cf6', strokeWidth: 4, fill: '', ...centerOpts() }), 'curved-arrow'),
    deleteSelected: () => { const a = fabricRef.current?.getActiveObject(); if(a) { fabricRef.current?.remove(a); fabricRef.current?.fire('object:modified'); } },
    setTextAlign: (a: string) => { const ac = fabricRef.current?.getActiveObject(); if (ac) { (ac as any).set('textAlign', a); fabricRef.current?.fire('object:modified'); } }
  };
};