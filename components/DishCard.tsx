import React, { useState } from 'react';
import { Dish } from '../types';
import { Button } from './Button';
import { Edit2, RefreshCw, Trash2, Wand2, Download, Maximize2 } from 'lucide-react';

interface DishCardProps {
  dish: Dish;
  onGenerate: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string) => void;
}

export const DishCard: React.FC<DishCardProps> = ({ dish, onGenerate, onDelete, onEdit }) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div 
      className="group relative bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-full transition-all hover:shadow-md"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Image Area */}
      <div className="relative aspect-[4/3] bg-slate-100 flex items-center justify-center overflow-hidden">
        {dish.imageStatus === 'pending' && (
          <div className="text-center p-6">
            <div className="w-16 h-16 bg-slate-200 rounded-full mx-auto mb-3 flex items-center justify-center text-slate-400">
              <Wand2 className="w-8 h-8" />
            </div>
            <p className="text-sm text-slate-500 font-medium">Ready to imagine</p>
          </div>
        )}

        {dish.imageStatus === 'generating' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 backdrop-blur-sm z-10">
            <div className="w-12 h-12 border-4 border-orange-200 border-t-orange-600 rounded-full animate-spin mb-3"></div>
            <p className="text-sm font-medium text-orange-600 animate-pulse">Creating masterpiece...</p>
          </div>
        )}
        
        {dish.imageStatus === 'editing' && (
           <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 backdrop-blur-sm z-10">
            <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-3"></div>
            <p className="text-sm font-medium text-blue-600 animate-pulse">Applying edits...</p>
          </div>
        )}

        {(dish.imageStatus === 'completed' || dish.imageStatus === 'editing') && dish.imageUrl && (
          <img 
            src={dish.imageUrl} 
            alt={dish.name} 
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        )}

        {dish.imageStatus === 'failed' && (
          <div className="text-center p-6 text-red-500">
            <p className="font-medium mb-1">Generation Failed</p>
            <p className="text-xs opacity-80">{dish.error || "Please try again"}</p>
          </div>
        )}

        {/* Overlay Actions */}
        {dish.imageStatus === 'completed' && (
          <div className={`absolute inset-0 bg-black/40 flex items-center justify-center gap-2 transition-opacity duration-200 ${isHovered ? 'opacity-100' : 'opacity-0'}`}>
            <Button 
              size="sm" 
              variant="secondary" 
              className="bg-white/90 hover:bg-white"
              onClick={() => onEdit(dish.id)}
              icon={<Edit2 className="w-4 h-4" />}
            >
              Edit
            </Button>
            <a 
              href={dish.imageUrl} 
              download={`menu-${dish.name.replace(/\s+/g, '-').toLowerCase()}.png`}
              className="inline-flex items-center justify-center px-4 py-2 rounded-lg font-medium transition-all duration-200 bg-white/90 hover:bg-white text-slate-700"
              onClick={(e) => e.stopPropagation()}
            >
              <Download className="w-4 h-4" />
            </a>
          </div>
        )}
      </div>

      {/* Content Area */}
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-semibold text-lg text-slate-900 leading-tight">{dish.name}</h3>
          {dish.imageStatus !== 'completed' && dish.imageStatus !== 'generating' && dish.imageStatus !== 'editing' && (
             <button 
              onClick={() => onDelete(dish.id)}
              className="text-slate-400 hover:text-red-500 p-1"
             >
               <Trash2 className="w-4 h-4" />
             </button>
          )}
        </div>
        <p className="text-slate-600 text-sm line-clamp-3 mb-4 flex-1">{dish.description}</p>
        
        <div className="mt-auto pt-4 border-t border-slate-100">
          {(dish.imageStatus === 'pending' || dish.imageStatus === 'failed') && (
            <Button 
              className="w-full" 
              onClick={() => onGenerate(dish.id)}
              icon={<Wand2 className="w-4 h-4" />}
            >
              Generate Photo
            </Button>
          )}
          {dish.imageStatus === 'completed' && (
            <div className="flex justify-between items-center text-xs text-slate-400">
              <span className="flex items-center gap-1"><Maximize2 className="w-3 h-3" /> High-Res</span>
              <span className="text-green-600 font-medium">Ready</span>
            </div>
          )}
           {(dish.imageStatus === 'generating' || dish.imageStatus === 'editing') && (
            <Button className="w-full" disabled variant="secondary">
              Processing...
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};