import React from 'react';
import { useStore } from '@/store/useStore';
import { ArrowUp, ArrowDown, Plus, Trash2, Columns, Rows } from 'lucide-react';

export const PropertiesPanel = () => {
  const { 
    slides, currentSlideIndex, activeObjectId, updateObjectProp, reorderObject 
  } = useStore();
  
  const currentSlide = slides[currentSlideIndex];
  const activeObj = currentSlide.objects.find(o => o.id === activeObjectId);

  // Helper to update specific table cell
  const updateTableCell = (r: number, c: number, val: string) => {
      if (!activeObj?.tableData) return;
      const newData = [...activeObj.tableData];
      newData[r] = [...newData[r]]; // Copy row
      newData[r][c] = val;
      updateObjectProp(activeObj.id, 'tableData', newData);
  };

  const addRow = () => {
      if (!activeObj?.tableData) return;
      const cols = activeObj.tableData[0].length;
      const newRow = Array(cols).fill("-");
      updateObjectProp(activeObj.id, 'tableData', [...activeObj.tableData, newRow]);
  };

  const addCol = () => {
      if (!activeObj?.tableData) return;
      const newData = activeObj.tableData.map(row => [...row, "-"]);
      updateObjectProp(activeObj.id, 'tableData', newData);
  };

  const removeRow = (rIndex: number) => {
      if (!activeObj?.tableData || activeObj.tableData.length <= 1) return;
      const newData = activeObj.tableData.filter((_, i) => i !== rIndex);
      updateObjectProp(activeObj.id, 'tableData', newData);
  };

  return (
    <div className="w-80 bg-gray-900 border-l border-gray-800 p-4 flex flex-col overflow-y-auto h-full scrollbar-thin">
      <div className="font-bold text-gray-500 text-sm mb-4">PROPERTIES</div>
      
      {activeObj ? (
        <div className="space-y-6">
          {/* HEADER */}
          <div className="text-xs font-mono bg-gray-800 p-2 rounded flex justify-between items-center border border-gray-700">
             <span className="capitalize text-blue-400 font-bold">{activeObj.type}</span>
             <span className="text-gray-500">{activeObj.id.slice(0,4)}</span>
          </div>

          {/* --- TABLE EDITOR --- */}
          {activeObj.type === 'table' && activeObj.tableData && (
             <div className="space-y-2">
                <label className="text-xs text-gray-400 font-bold uppercase">Table Content</label>
                <div className="flex gap-2 mb-2">
                    <button onClick={addRow} className="flex-1 bg-gray-800 hover:bg-gray-700 text-xs py-1 rounded border border-gray-600 flex items-center justify-center gap-1">
                        <Rows size={12}/> +Row
                    </button>
                    <button onClick={addCol} className="flex-1 bg-gray-800 hover:bg-gray-700 text-xs py-1 rounded border border-gray-600 flex items-center justify-center gap-1">
                        <Columns size={12}/> +Col
                    </button>
                </div>
                
                <div className="overflow-x-auto border border-gray-700 rounded bg-black/20 p-2">
                    <table className="w-full text-xs">
                        <tbody>
                            {activeObj.tableData.map((row, r) => (
                                <tr key={r}>
                                    {row.map((cell, c) => (
                                        <td key={c} className="p-0.5">
                                            <input 
                                                className="w-full bg-gray-800 border border-gray-700 rounded px-1 py-1 text-center focus:border-blue-500 outline-none"
                                                value={cell}
                                                onChange={(e) => updateTableCell(r, c, e.target.value)}
                                            />
                                        </td>
                                    ))}
                                    <td className="w-4">
                                        <button onClick={() => removeRow(r)} className="text-red-500 hover:bg-red-900/30 rounded p-1">
                                            <Trash2 size={10}/>
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
             </div>
          )}

          {/* --- TEXT EDITOR --- */}
          {['textbox', 'heading', 'bullet'].includes(activeObj.type) && (
            <div>
              <label className="text-xs text-gray-400">Content</label>
              <textarea 
                rows={4} 
                value={activeObj.text} 
                onChange={e => updateObjectProp(activeObj.id, 'text', e.target.value)} 
                className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-sm mt-1 focus:border-blue-500 outline-none"
              />
              <div className="flex gap-2 mt-2">
                 <div className="flex-1">
                     <label className="text-[10px] text-gray-500">Size</label>
                     <input type="number" value={activeObj.fontSize} onChange={e => updateObjectProp(activeObj.id, 'fontSize', parseInt(e.target.value))} className="w-full bg-gray-800 border border-gray-700 rounded p-1 text-xs" />
                 </div>
                 <div className="flex-[2]">
                     <label className="text-[10px] text-gray-500">Font</label>
                     <select value={activeObj.fontFamily} onChange={e => updateObjectProp(activeObj.id, 'fontFamily', e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded p-1 text-xs">
                        <option value="Arial">Arial</option>
                        <option value="Times New Roman">Times New Roman</option>
                        <option value="Courier New">Courier</option>
                     </select>
                 </div>
              </div>
            </div>
          )}

          {/* --- COLOR PICKER --- */}
          <div>
             <label className="text-xs text-gray-400 uppercase font-bold">Appearance</label>
             <div className="mt-2 flex items-center gap-3">
                 <div className="flex-1">
                     <label className="text-[10px] text-gray-500 block mb-1">Color</label>
                     <div className="flex gap-2 items-center">
                         <input type="color" 
                           value={activeObj.type.includes('arrow') ? activeObj.stroke : (activeObj.fill === 'transparent' ? '#000000' : activeObj.fill)}
                           onChange={e => {
                               if(activeObj.type.includes('arrow')) updateObjectProp(activeObj.id, 'stroke', e.target.value);
                               else updateObjectProp(activeObj.id, 'fill', e.target.value);
                           }}
                           className="w-8 h-8 bg-transparent cursor-pointer rounded overflow-hidden"
                         />
                         <span className="text-xs font-mono text-gray-400">
                             {activeObj.type.includes('arrow') ? activeObj.stroke : activeObj.fill}
                         </span>
                     </div>
                 </div>
             </div>
          </div>

          <hr className="border-gray-800"/>

          {/* --- ANIMATION --- */}
          <div>
             <label className="text-xs text-gray-400 uppercase font-bold">Animation</label>
             <div className="mt-2 space-y-2">
                 <select value={activeObj.animationType} onChange={e => updateObjectProp(activeObj.id, 'animationType', e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded p-1 text-sm">
                     <option value="Create">Create (Draw)</option>
                     <option value="Write">Write (Text)</option>
                     <option value="FadeIn">Fade In</option>
                     <option value="Grow">Grow</option>
                 </select>
                 <div className="flex items-center gap-2">
                     <span className="text-xs text-gray-500">Duration:</span>
                     <input 
                        type="number" 
                        step="0.1" 
                        value={activeObj.duration} 
                        onChange={e => updateObjectProp(activeObj.id, 'duration', parseFloat(e.target.value))}
                        className="w-16 bg-gray-800 border border-gray-700 rounded p-1 text-xs"
                     />
                     <span className="text-xs text-gray-500">sec</span>
                 </div>
             </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center text-gray-600 opacity-50">
            <div className="w-12 h-12 border-2 border-dashed border-gray-600 rounded mb-2"></div>
            <span className="text-xs">Select an Object</span>
        </div>
      )}

      {/* --- LAYER LIST --- */}
      <div className="mt-auto border-t border-gray-800 pt-4 bg-gray-900 sticky bottom-0">
         <div className="font-bold text-gray-500 text-xs mb-2 uppercase flex justify-between">
             <span>Layers</span>
             <span className="text-[10px]">{currentSlide.objects.length} Items</span>
         </div>
         <div className="space-y-1 max-h-40 overflow-y-auto">
             {currentSlide.objects.map((obj, idx) => (
                 <div key={obj.id} className={`flex justify-between items-center p-2 rounded text-xs border ${obj.id === activeObjectId ? 'bg-blue-900/20 border-blue-500/50 text-blue-100' : 'bg-gray-800 border-transparent text-gray-400 hover:bg-gray-800/80'}`}>
                     <span className="truncate w-32 font-medium">
                         {obj.text || obj.type}
                     </span>
                     <div className="flex gap-1">
                         <button onClick={() => reorderObject(idx, idx-1)} disabled={idx===0} className="hover:text-white disabled:opacity-20"><ArrowUp size={12}/></button>
                         <button onClick={() => reorderObject(idx, idx+1)} disabled={idx===currentSlide.objects.length-1} className="hover:text-white disabled:opacity-20"><ArrowDown size={12}/></button>
                     </div>
                 </div>
             ))}
         </div>
      </div>
    </div>
  );
};