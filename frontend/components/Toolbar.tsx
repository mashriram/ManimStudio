import React from 'react';
import { 
  Square, Circle, Type, ArrowRight, MoveHorizontal, CornerUpRight, 
  AlignLeft, AlignCenter, AlignRight, List, Image as ImageIcon, 
  Trash2, Table as TableIcon
} from 'lucide-react';

interface ToolbarProps {
  onAdd: (type: string, opts?: any) => void;
  onDelete: () => void;
  onAlign: (align: string) => void;
  onUpload: () => void;
}

export const Toolbar = ({ onAdd, onDelete, onAlign, onUpload }: ToolbarProps) => {
  return (
    <div className="flex items-center gap-1 bg-gray-800 p-1 rounded-lg border border-gray-700">
      <Btn icon={<Square size={16}/>} onClick={() => onAdd('rect')} tip="Rectangle" />
      <Btn icon={<Circle size={16}/>} onClick={() => onAdd('circle')} tip="Circle" />
      
      <div className="w-px h-6 bg-gray-700 mx-1"></div>
      
      <Btn icon={<Type size={16}/>} onClick={() => onAdd('text')} tip="Paragraph" />
      <Btn icon={<span className="font-bold text-xs">H1</span>} onClick={() => onAdd('heading')} tip="Heading" />
      <Btn icon={<List size={16}/>} onClick={() => onAdd('bullet')} tip="Bullet List" />
      <Btn icon={<TableIcon size={16}/>} onClick={() => onAdd('table')} tip="Table" />
      
      <div className="w-px h-6 bg-gray-700 mx-1"></div>
      
      <div className="flex bg-gray-900 rounded mx-1">
        <Btn icon={<AlignLeft size={16}/>} onClick={() => onAlign('left')} />
        <Btn icon={<AlignCenter size={16}/>} onClick={() => onAlign('center')} />
        <Btn icon={<AlignRight size={16}/>} onClick={() => onAlign('right')} />
      </div>
      
      <div className="w-px h-6 bg-gray-700 mx-1"></div>
      
      <Btn icon={<ArrowRight size={16}/>} onClick={() => onAdd('arrow')} tip="Arrow" />
      <Btn icon={<MoveHorizontal size={16}/>} onClick={() => onAdd('double-arrow')} tip="Double Arrow" />
      <Btn icon={<CornerUpRight size={16}/>} onClick={() => onAdd('curved-arrow')} tip="Curved Arrow" />
      
      <div className="w-px h-6 bg-gray-700 mx-1"></div>
      
      <Btn icon={<ImageIcon size={16}/>} onClick={onUpload} tip="Upload Image" />
      <Btn icon={<Trash2 size={16} className="text-red-400"/>} onClick={onDelete} tip="Delete" />
    </div>
  );
};

const Btn = ({ icon, onClick, tip }: any) => (
  <button onClick={onClick} title={tip} className="p-1.5 hover:bg-gray-700 rounded text-gray-300 hover:text-white transition">
    {icon}
  </button>
);