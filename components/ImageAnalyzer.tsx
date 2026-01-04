import React, { useState } from 'react';
import { analyzeImage } from '../services/geminiService';
import { Upload, ScanEye, Check, Loader2, AlertTriangle } from 'lucide-react';

const ImageAnalyzer: React.FC = () => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('');
  const [analysis, setAnalysis] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        // Strip prefix for API
        const base64Data = base64String.split(',')[1];
        const mime = base64String.split(';')[0].split(':')[1];
        
        setSelectedImage(base64String);
        setMimeType(mime);
        setAnalysis('');
        // Auto analyze on upload
        performAnalysis(base64Data, mime);
      };
      reader.readAsDataURL(file);
    }
  };

  const performAnalysis = async (base64Data: string, mime: string) => {
    setIsAnalyzing(true);
    try {
      const result = await analyzeImage(
        base64Data, 
        mime, 
        `Analyze this image in the context of postpartum care. 
        If it appears to be a medical image (like a wound or rash), describe what you see objectively and advise consulting a provider. 
        DO NOT provide a medical diagnosis. 
        If it's a document, summarize the key points.
        Format the output with markdown.`
      );
      setAnalysis(result);
    } catch (error) {
      setAnalysis("Failed to analyze image. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="h-full flex flex-col lg:flex-row gap-6 p-6 animate-fade-in max-w-6xl mx-auto">
      {/* Upload Area */}
      <div className="flex-1 flex flex-col space-y-6">
        <div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Health Scanner</h2>
            <p className="text-slate-600">
                Upload a photo of a document, incision site, or symptom for instant AI assessment. 
                <span className="block mt-1 font-semibold text-rose-600">Not for emergencies.</span>
            </p>
        </div>

        <div className="flex-1 min-h-[400px] bg-slate-50 border-2 border-dashed border-slate-300 rounded-2xl flex flex-col items-center justify-center relative overflow-hidden group hover:border-rose-300 transition-colors">
          {selectedImage ? (
            <img 
              src={selectedImage} 
              alt="Uploaded" 
              className="w-full h-full object-contain p-4"
            />
          ) : (
            <div className="text-center p-8">
              <div className="w-16 h-16 bg-white rounded-full shadow-sm flex items-center justify-center mx-auto mb-4 text-slate-400 group-hover:text-rose-500 transition-colors">
                <Upload size={32} />
              </div>
              <p className="text-slate-900 font-medium">Click to upload or drag and drop</p>
              <p className="text-slate-500 text-sm mt-1">PNG, JPG supported</p>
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

      {/* Results Area */}
      <div className="flex-1 bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center gap-2">
          <ScanEye size={20} className="text-slate-600" />
          <span className="font-semibold text-slate-700">Analysis Result</span>
        </div>
        
        <div className="flex-1 p-6 overflow-y-auto">
          {!selectedImage ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400">
              <p>Upload an image to see analysis</p>
            </div>
          ) : isAnalyzing ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-500 space-y-4">
              <Loader2 size={40} className="animate-spin text-rose-500" />
              <p>Analyzing image structure...</p>
            </div>
          ) : (
            <div className="prose prose-slate prose-sm max-w-none">
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4 flex items-start gap-3">
                    <AlertTriangle className="text-amber-600 flex-shrink-0" size={18} />
                    <p className="text-xs text-amber-800 m-0">
                        <strong>Disclaimer:</strong> This is an AI assessment, not a medical diagnosis. Always consult your midwife or doctor for medical advice.
                    </p>
                </div>
                {/* Simple markdown rendering for demo */}
                {analysis.split('\n').map((line, i) => (
                    <p key={i} className={line.startsWith('**') ? 'font-bold text-slate-900 mt-4' : 'mb-2'}>
                        {line.replace(/\*\*/g, '')}
                    </p>
                ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImageAnalyzer;