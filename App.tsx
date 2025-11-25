import React, { useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Camera, Plus, ChefHat, Settings2, Image as ImageIcon, Sparkles, LogOut, Info } from 'lucide-react';

import { Dish, PhotoStyle, ImageResolution } from './types';
import { Button } from './components/Button';
import { DishCard } from './components/DishCard';
import { EditModal } from './components/EditModal';
import { generateDishImage, editDishImage } from './services/geminiService';

const App: React.FC = () => {
  const [apiKeySet, setApiKeySet] = useState<boolean>(false);
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [selectedStyle, setSelectedStyle] = useState<PhotoStyle>('modern');
  const [selectedResolution, setSelectedResolution] = useState<ImageResolution>('1K');
  
  // New Dish Form State
  const [newDishName, setNewDishName] = useState('');
  const [newDishDesc, setNewDishDesc] = useState('');

  // Editing State
  const [editingDishId, setEditingDishId] = useState<string | null>(null);

  useEffect(() => {
    checkApiKey();
  }, []);

  const checkApiKey = async () => {
    try {
      if (window.aistudio && window.aistudio.hasSelectedApiKey) {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        setApiKeySet(hasKey);
      } else {
        // Fallback for dev environments without the specific wrapper, though requirement implies strictly using it.
        // We will assume false if the API is missing to be safe, or check process.env if we were allowed (but we are guided to use the window object).
        // For the sake of this code running if the window object is mocked or real:
        setApiKeySet(false);
      }
    } catch (e) {
      console.error("Error checking API key", e);
      setApiKeySet(false);
    }
  };

  const handleConnectKey = async () => {
    if (window.aistudio && window.aistudio.openSelectKey) {
      await window.aistudio.openSelectKey();
      // Assume success as per instructions to avoid race conditions
      setApiKeySet(true);
    } else {
      alert("AI Studio environment not detected. Please ensure you are running in the correct environment.");
    }
  };

  const handleAddDish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDishName.trim() || !newDishDesc.trim()) return;

    const newDish: Dish = {
      id: uuidv4(),
      name: newDishName,
      description: newDishDesc,
      imageStatus: 'pending'
    };

    setDishes(prev => [newDish, ...prev]);
    setNewDishName('');
    setNewDishDesc('');
  };

  const handleDeleteDish = (id: string) => {
    setDishes(prev => prev.filter(d => d.id !== id));
  };

  const handleGenerate = async (id: string) => {
    const dish = dishes.find(d => d.id === id);
    if (!dish) return;

    setDishes(prev => prev.map(d => d.id === id ? { ...d, imageStatus: 'generating', error: undefined } : d));

    try {
      const imageUrl = await generateDishImage(dish.name, dish.description, selectedStyle, selectedResolution);
      setDishes(prev => prev.map(d => d.id === id ? { ...d, imageStatus: 'completed', imageUrl } : d));
    } catch (error: any) {
      console.error(error);
      let errorMessage = error.message || "Unknown error";
      const errorString = JSON.stringify(error);
      
      // Handle permission denied (403) by forcing key re-selection
      if (
        errorMessage.includes("403") || 
        errorMessage.includes("PERMISSION_DENIED") || 
        errorMessage.includes("permission") ||
        errorString.includes("PERMISSION_DENIED") ||
        errorString.includes("403")
      ) {
        alert("Permission Denied: Please select a Google Cloud Project with billing enabled to use the Pro image model.");
        setApiKeySet(false);
      }

      setDishes(prev => prev.map(d => d.id === id ? { ...d, imageStatus: 'failed', error: errorMessage } : d));
    }
  };

  const handleEditSubmit = async (instruction: string) => {
    if (!editingDishId) return;
    
    const dish = dishes.find(d => d.id === editingDishId);
    if (!dish || !dish.imageUrl) return;

    // Close modal immediately
    setEditingDishId(null);

    // Update status
    setDishes(prev => prev.map(d => d.id === dish.id ? { ...d, imageStatus: 'editing', error: undefined } : d));

    try {
      const newImageUrl = await editDishImage(dish.imageUrl, instruction);
      setDishes(prev => prev.map(d => d.id === dish.id ? { ...d, imageStatus: 'completed', imageUrl: newImageUrl } : d));
    } catch (error: any) {
      console.error(error);
      let errorMessage = error.message || "Unknown error";
      const errorString = JSON.stringify(error);

      // Handle permission denied (403) for editing as well
      if (
        errorMessage.includes("403") || 
        errorMessage.includes("PERMISSION_DENIED") || 
        errorMessage.includes("permission") ||
        errorString.includes("PERMISSION_DENIED") ||
        errorString.includes("403")
      ) {
         alert("Permission Denied: Please select a Google Cloud Project with billing enabled.");
         setApiKeySet(false);
      }

      // Revert status to completed but show error
      setDishes(prev => prev.map(d => d.id === dish.id ? { ...d, imageStatus: 'completed', error: "Edit failed: " + errorMessage } : d));
    }
  };

  // Render Landing if no API Key
  if (!apiKeySet) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center border border-slate-100">
          <div className="w-20 h-20 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <Camera className="w-10 h-10" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Virtual Food Photographer</h1>
          <p className="text-slate-600 mb-8">
            Create professional, high-end food photography for your menu in seconds using advanced AI.
          </p>
          
          <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 mb-8 text-left">
            <h3 className="flex items-center gap-2 font-semibold text-blue-800 text-sm mb-2">
              <Info className="w-4 h-4" />
              Billing Requirement
            </h3>
            <p className="text-xs text-blue-700 leading-relaxed">
              This application uses the <strong>Gemini 3 Pro</strong> model for high-resolution image generation. 
              You must select a paid Google Cloud Project to proceed. 
              <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="underline font-medium ml-1">
                Learn more about billing
              </a>.
            </p>
          </div>

          <Button onClick={handleConnectKey} className="w-full py-3 text-lg" icon={<Sparkles className="w-5 h-5" />}>
            Connect Google Cloud Project
          </Button>
        </div>
      </div>
    );
  }

  const editingDish = editingDishId ? dishes.find(d => d.id === editingDishId) : undefined;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-orange-600 p-1.5 rounded-lg text-white">
              <Camera className="w-5 h-5" />
            </div>
            <span className="font-bold text-lg tracking-tight">Virtual Food Photographer</span>
          </div>
          <div className="flex items-center gap-4">
             {/* Only for demo purposes if user wants to switch key, though standard flow usually locks it for session */}
            <Button variant="ghost" size="sm" onClick={handleConnectKey} className="text-xs hidden md:flex">
               Switch Project
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Controls Section */}
        <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-8">
          <div className="flex flex-col lg:flex-row gap-8">
            
            {/* Add Dish Form */}
            <div className="flex-1">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <ChefHat className="w-5 h-5 text-orange-600" />
                Add Menu Item
              </h2>
              <form onSubmit={handleAddDish} className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1 space-y-3">
                  <input
                    type="text"
                    placeholder="Dish Name (e.g. Truffle Mushroom Risotto)"
                    value={newDishName}
                    onChange={(e) => setNewDishName(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Description (ingredients, plating details...)"
                    value={newDishDesc}
                    onChange={(e) => setNewDishDesc(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none"
                  />
                </div>
                <Button type="submit" className="h-auto sm:w-24 flex-shrink-0" disabled={!newDishName || !newDishDesc}>
                  <Plus className="w-5 h-5" />
                </Button>
              </form>
            </div>

            <div className="w-px bg-slate-200 hidden lg:block"></div>

            {/* Config */}
            <div className="lg:w-1/3 space-y-6">
              <div>
                <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Settings2 className="w-4 h-4" />
                  Photography Style
                </h2>
                <div className="grid grid-cols-3 gap-2">
                  {(['rustic', 'modern', 'social'] as PhotoStyle[]).map((style) => (
                    <button
                      key={style}
                      onClick={() => setSelectedStyle(style)}
                      className={`px-3 py-2 rounded-lg text-sm font-medium border transition-all ${
                        selectedStyle === style 
                          ? 'bg-orange-50 border-orange-200 text-orange-700 ring-1 ring-orange-200' 
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {style.charAt(0).toUpperCase() + style.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                 <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <ImageIcon className="w-4 h-4" />
                  Resolution (Pro)
                </h2>
                <div className="flex items-center gap-2">
                  {(['1K', '2K', '4K'] as ImageResolution[]).map((res) => (
                    <button
                      key={res}
                      onClick={() => setSelectedResolution(res)}
                       className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium border transition-all ${
                        selectedResolution === res 
                          ? 'bg-indigo-50 border-indigo-200 text-indigo-700 ring-1 ring-indigo-200' 
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {res}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Results Grid */}
        {dishes.length === 0 ? (
          <div className="text-center py-20 bg-slate-100 rounded-3xl border-2 border-dashed border-slate-200">
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
              <ImageIcon className="w-8 h-8 text-slate-300" />
            </div>
            <h3 className="text-xl font-medium text-slate-900">Your Menu is Empty</h3>
            <p className="text-slate-500 mt-2 max-w-sm mx-auto">Add your first dish above to start generating AI food photography.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {dishes.map(dish => (
              <DishCard 
                key={dish.id} 
                dish={dish} 
                onGenerate={handleGenerate}
                onDelete={handleDeleteDish}
                onEdit={setEditingDishId}
              />
            ))}
          </div>
        )}
      </main>

      {editingDish && (
        <EditModal 
          dish={editingDish}
          isOpen={!!editingDishId}
          onClose={() => setEditingDishId(null)}
          onSubmit={handleEditSubmit}
        />
      )}
    </div>
  );
};

export default App;