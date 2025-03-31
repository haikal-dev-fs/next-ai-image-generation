'use client';

import { Input } from "@/components/ui/input";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { InfoIcon, Download, Copy, Check, Link } from "lucide-react";

export default function Home() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [showImages, setShowImages] = useState(false);
  const [showApiInfo, setShowApiInfo] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [downloadingIndex, setDownloadingIndex] = useState<number | null>(null);
  const [generatedImages, setGeneratedImages] = useState<Array<{
    url: string;
    width: number;
    height: number;
  }>>([]);

  const handleCopyImage = async (url: string, index: number) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch (err) {
      console.error('Failed to copy image URL:', err);
    }
  };

  const handleDownloadImage = async (url: string, index: number) => {
    try {
      setDownloadingIndex(index);
      const response = await fetch(url);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `generated-image-${index + 1}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
      setTimeout(() => setDownloadingIndex(null), 2000);
    } catch (err) {
      console.error('Failed to download image:', err);
    }
  };

  const generateImages = async (prompt: string) => {
    setIsGenerating(true);
    setShowImages(true);
    
    try {
      const response = await fetch('/api/fal', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt })
      });

      if (!response.ok) {
        throw new Error('Failed to generate images');
      }

      const result = await response.json();
      if (result.data?.images) {
        setGeneratedImages(result.data.images);
      } else {
        console.error('Unexpected response format:', result);
      }
    } catch (error) {
      console.error('Failed to generate images:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerate = async (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && prompt.trim()) {
      await generateImages(prompt);
    }
  };

  return (
    <div className="min-h-screen bg-white relative">
      {/* Background dots pattern */}
      <div className="absolute inset-0 w-full h-full" 
        style={{
          backgroundImage: 'radial-gradient(circle, #e5e7eb 1px, transparent 1px)',
          backgroundSize: '30px 30px',
          opacity: 0.3,
        }}
      />

      {/* Content */}
      <div className="relative">
        {/* Top Navigation Bar */}
        <nav className="w-full bg-slate-700 text-white px-6 py-4 shadow-md flex justify-between items-center">
          <h1 className="text-xl font-medium">Home</h1>
          <button
            onClick={() => setShowApiInfo(true)}
            className="p-2 hover:bg-slate-600 rounded-full transition-colors"
          >
            <InfoIcon className="w-5 h-5" />
          </button>
        </nav>

        {/* API Info Modal */}
        {showApiInfo && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-8 max-w-md mx-4 relative">
              <button
                onClick={() => setShowApiInfo(false)}
                className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
              <h2 className="text-2xl font-bold mb-4">Apa itu API?</h2>
              <div className="space-y-4 text-gray-600">
                <p>
                  Bayangkan API seperti pelayan restoran! 🍽️
                </p>
                <p>
                  Ketika Anda di restoran:
                  - Anda (aplikasi) memesan makanan
                  - Pelayan (API) mencatat pesanan Anda
                  - Pelayan pergi ke dapur (server) untuk mengambil makanan
                  - Pelayan kembali dengan makanan Anda
                </p>
                <p>
                  API bekerja dengan cara yang sama:
                  - Aplikasi Anda meminta data
                  - API menerima permintaan
                  - API mengambil data dari server
                  - API mengirim data kembali ke aplikasi Anda
                </p>
                <p className="text-blue-700 font-medium">
                  Singkatnya: API adalah perantara yang memungkinkan dua aplikasi berbicara satu sama lain! 🤝
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Main Content */}
        <main className="container mx-auto px-4 py-8">
          {/* Input Field */}
          <div className="max-w-2xl mx-auto mb-12">
            <Input 
              placeholder="Describe the image you want to generate..."
              className="w-full py-6 px-4 bg-blue-50 border-blue-200 focus:border-blue-300 focus:ring-blue-200 text-lg rounded-xl"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={handleGenerate}
            />
          </div>

          {/* Image Grid */}
          {showImages && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
              {(isGenerating ? [null, null] : generatedImages).map((image, i) => (
                <div 
                  key={i}
                  className={cn(
                    "aspect-video rounded-lg shadow-sm overflow-hidden relative group",
                    "transition-all duration-700 ease-in-out",
                    isGenerating ? "animate-pulse" : ""
                  )}
                >
                  <div className={cn(
                    "w-full h-full",
                    isGenerating ? [
                      "bg-gradient-to-br from-blue-50 via-blue-50 to-blue-100",
                      "blur-sm scale-105"
                    ].join(" ") : "bg-blue-50"
                  )}>
                    {!isGenerating && (
                      image ? (
                        <>
                          <img 
                            src={image.url} 
                            alt={`Generated image ${i + 1}`}
                            className="w-full h-full object-cover"
                            width={image.width}
                            height={image.height}
                          />
                          <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => handleCopyImage(image.url, i)}
                              className="p-2 bg-white/90 rounded-full hover:bg-white transition-colors shadow-lg"
                            >
                              {copiedIndex === i ? (
                                <Check className="w-5 h-5 text-green-500" />
                              ) : (
                                <Copy className="w-5 h-5 text-gray-700" />
                              )}
                            </button>
                            <button
                              onClick={() => handleDownloadImage(image.url, i)}
                              className="p-2 bg-white/90 rounded-full hover:bg-white transition-colors shadow-lg"
                            >
                              {downloadingIndex === i ? (
                                <Check className="w-5 h-5 text-green-500" />
                              ) : (
                                <Download className="w-5 h-5 text-gray-700" />
                              )}
                            </button>
                          </div>
                        </>
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <p className="text-blue-700">Generated image will appear here</p>
                        </div>
                      )
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
