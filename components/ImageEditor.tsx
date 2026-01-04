import React, { useState } from 'react';
import { editImage } from '../services/geminiService';
import { Wand2, Download, Image as ImageIcon, Loader2 } from 'lucide-react';

const ImageEditor: React.FC = () => {
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [sourceMime, setSourceMime] = useState<string>('');
  const [prompt, setPrompt] = useState('');
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setSourceImage(base64String);
        setSourceMime(base64String.split(';')[0].split(':')[1]);
        setResultImage(null); // Reset result on new upload
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEdit = async () => {
    if (!sourceImage || !prompt.trim()) return;

    setIsProcessing(true);
    try {
        const base64Data = sourceImage.split(',')[1];
        const result = await editImage(base64Data, sourceMime, prompt);
        
        if (result.imageUrl) {
            setResultImage(result.imageUrl);
        } else {
            alert("No image was generated. The model might have only returned text: " + result.text);
        }
    } catch (error) {
        console.error(error);
        alert("Failed to edit image.");
    } finally {
        setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-8 animate-fade-in">
      <div className="flex items-center gap-3">
        <div className="p-3 bg-purple-100 text-purple-600 rounded-xl">
            <Wand2 size={24} />
        </div>
        <div>
            <h2 className="text-2xl font-bold text-slate-900">Memory Maker</h2>
            <p className="text-slate-500">Enhance your baby photos with AI. Add filters, remove items, or get creative.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Source */}
        <div className="space-y-4">
            <h3 className="font-semibold text-slate-700">1. Upload Photo</h3>
            <div className="aspect-square bg-slate-100 rounded-2xl border-2 border-dashed border-slate-300 relative flex items-center justify-center overflow-hidden">
                {sourceImage ? (
                    <img src={sourceImage} alt="Original" className="w-full h-full object-cover" />
                ) : (
                    <div className="text-center text-slate-400">
                        <ImageIcon className="mx-auto mb-2" size={32} />
                        <span className="text-sm">Select a photo</span>
                    </div>
                )}
                <input 
                    type="file" 
                    accept="image/*"
                    onChange={handleFileChange}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                />
            </div>
        </div>

        {/* Editor Controls & Result */}
        <div className="space-y-6 flex flex-col">
            <div>
                <h3 className="font-semibold text-slate-700 mb-4">2. Describe Changes</h3>
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="e.g., 'Make it look like a vintage polaroid' or 'Add a cute hat'"
                        className="flex-1 border border-slate-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-purple-200 focus:outline-none"
                    />
                    <button
                        onClick={handleEdit}
                        disabled={!sourceImage || !prompt || isProcessing}
                        className="bg-purple-600 text-white px-6 rounded-xl font-medium hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        {isProcessing ? <Loader2 className="animate-spin" /> : 'Generate'}
                    </button>
                </div>
            </div>

            <div className="flex-1 bg-purple-50 rounded-2xl border border-purple-100 p-4 flex flex-col">
                 <h3 className="font-semibold text-purple-900 mb-2 text-sm">Result</h3>
                 <div className="flex-1 flex items-center justify-center bg-white rounded-xl overflow-hidden border border-purple-100 relative">
                    {resultImage ? (
                        <img src={resultImage} alt="Edited" className="max-h-full max-w-full object-contain" />
                    ) : (
                        <span className="text-purple-300 text-sm">AI generation will appear here</span>
                    )}
                 </div>
                 {resultImage && (
                     <a 
                        href={resultImage} 
                        download="nurture-bc-memory.png"
                        className="mt-3 flex items-center justify-center gap-2 w-full py-2 bg-white text-purple-600 border border-purple-200 rounded-lg hover:bg-purple-50 text-sm font-medium"
                     >
                        <Download size={16} /> Save Image
                     </a>
                 )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default ImageEditor;