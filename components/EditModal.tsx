import React, { useState } from 'react';
import { X, Wand2, ArrowRight } from 'lucide-react';
import { Button } from './Button';
import { Dish } from '../types';

interface EditModalProps {
  dish: Dish;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (instruction: string) => void;
}

export const EditModal: React.FC<EditModalProps> = ({ dish, isOpen, onClose, onSubmit }) => {
  const [instruction, setInstruction] = useState('');

  if (!isOpen || !dish.imageUrl) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (instruction.trim()) {
      onSubmit(instruction);
      setInstruction('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col md:flex-row max-h-[90vh]">
        
        {/* Image Preview Side */}
        <div className="w-full md:w-1/2 bg-slate-900 flex items-center justify-center p-6 relative">
          <img 
            src={dish.imageUrl} 
            alt={dish.name} 
            className="max-w-full max-h-[50vh] md:max-h-full object-contain rounded-lg shadow-lg"
          />
          <div className="absolute bottom-4 left-4 bg-black/50 text-white px-3 py-1 rounded-full text-xs font-medium backdrop-blur-md border border-white/10">
            Editing with Gemini 2.5 Flash
          </div>
        </div>

        {/* Controls Side */}
        <div className="w-full md:w-1/2 flex flex-col p-6 md:p-8">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Edit Photo</h2>
              <p className="text-slate-500 text-sm mt-1">{dish.name}</p>
            </div>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-slate-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5 text-slate-500" />
            </button>
          </div>

          <div className="flex-1">
            <div className="bg-orange-50 border border-orange-100 rounded-lg p-4 mb-6">
              <h4 className="text-sm font-semibold text-orange-800 mb-2 flex items-center gap-2">
                <Wand2 className="w-4 h-4" />
                AI Editing Tips
              </h4>
              <ul className="text-sm text-orange-700 space-y-1 list-disc list-inside">
                <li>"Add steam rising from the dish"</li>
                <li>"Make the lighting warmer"</li>
                <li>"Add a glass of red wine in the background"</li>
                <li>"Remove the garnish"</li>
              </ul>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  What would you like to change?
                </label>
                <textarea
                  value={instruction}
                  onChange={(e) => setInstruction(e.target.value)}
                  placeholder="e.g., Add a vintage filter, make it look more spicy..."
                  className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 min-h-[120px] resize-none text-slate-900"
                  autoFocus
                />
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <Button type="button" variant="secondary" onClick={onClose}>
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={!instruction.trim()}
                  icon={<Wand2 className="w-4 h-4" />}
                >
                  Apply Edit
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};