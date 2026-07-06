import React, { useState, useEffect } from 'react';
import { QRType, QRConfig, HistoryItem } from './types';
import PresetTabs from './components/PresetTabs';
import QRPreview from './components/QRPreview';
import HistoryList from './components/HistoryList';
import { QrCode, Sparkles } from 'lucide-react';

export default function App() {
  // Current active payload type
  const [activeType, setActiveType] = useState<QRType>('url');
  
  // Encoded QR payload value and a friendly title for history
  const [payload, setPayload] = useState<{ value: string; title: string }>({
    value: 'https://google.com',
    title: 'Link: google.com'
  });

  // Current structured data form inputs to save in history
  const [structuredData, setStructuredData] = useState<any>(null);

  // Initial values to pass down to PresetTabs (for history restoration)
  const [initialFormValues, setInitialFormValues] = useState<any>({
    url: 'https://google.com'
  });

  // Main custom style and size configuration
  const [config, setConfig] = useState<QRConfig>({
    type: 'url',
    value: 'https://google.com',
    fgColor: '#000000', // Absolute Black
    bgColor: '#ffffff', // Clean White
    errorCorrectionLevel: 'Q', // Quartile (25% redundant)
    margin: 4,
    size: 350,
    logoUrl: null,
    logoSize: 20,
    logoPadding: 4
  });

  // History state synced with LocalStorage
  const [history, setHistory] = useState<HistoryItem[]>([]);

  // Load history on initialization
  useEffect(() => {
    try {
      const stored = localStorage.getItem('qr_generator_history');
      if (stored) {
        setHistory(JSON.parse(stored));
      }
    } catch (e) {
      console.warn('Could not read QR generator history from localStorage.', e);
    }
  }, []);

  // Update QR payload details from PresetTabs
  const handlePayloadChange = (
    newPayload: { value: string; title: string },
    currentFormValues: any
  ) => {
    setPayload(newPayload);
    setStructuredData(currentFormValues);
  };

  // Partially update config
  const handleConfigChange = (newConfig: Partial<QRConfig>) => {
    setConfig((prev) => ({ ...prev, ...newConfig }));
  };

  // Add a generated item to the library/history
  const handleSaveToHistory = () => {
    if (!payload.value) return;

    // Check if item already exists with exact same value, colors, and logo to prevent spamming
    const exists = history.some(
      (item) =>
        item.value === payload.value &&
        item.config.fgColor === config.fgColor &&
        item.config.bgColor === config.bgColor &&
        item.config.logoUrl === config.logoUrl
    );

    if (exists) return; // Skip saving duplicates

    const newItem: HistoryItem = {
      id: `qr_${Date.now()}`,
      title: payload.title || 'QR Code',
      type: activeType,
      value: payload.value,
      timestamp: Date.now(),
      config: {
        fgColor: config.fgColor,
        bgColor: config.bgColor,
        errorCorrectionLevel: config.errorCorrectionLevel,
        margin: config.margin,
        size: config.size,
        logoUrl: config.logoUrl,
        logoSize: config.logoSize,
        logoPadding: config.logoPadding
      },
      structuredData: {
        // Only save the active type's form data to save space
        [activeType]: structuredData?.[activeType]
      }
    };

    const updatedHistory = [newItem, ...history].slice(0, 30); // Limit to 30 items
    setHistory(updatedHistory);
    localStorage.setItem('qr_generator_history', JSON.stringify(updatedHistory));
  };

  // Load a historical item back into active states
  const handleSelectHistoryItem = (item: HistoryItem) => {
    setActiveType(item.type);
    setPayload({ value: item.value, title: item.title });
    
    // Set style configs
    setConfig((prev) => ({
      ...prev,
      ...item.config
    }));

    // Restore form inputs in PresetTabs
    if (item.structuredData) {
      setInitialFormValues((prev: any) => ({
        ...prev,
        ...item.structuredData
      }));
    }
  };

  // Delete a single history log
  const handleDeleteHistoryItem = (id: string) => {
    const updated = history.filter((item) => item.id !== id);
    setHistory(updated);
    localStorage.setItem('qr_generator_history', JSON.stringify(updated));
  };

  // Clear all history logs
  const handleClearHistory = () => {
    if (window.confirm('Are you sure you want to delete all saved QR codes from your history?')) {
      setHistory([]);
      localStorage.removeItem('qr_generator_history');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 antialiased py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-10">
        {/* Header Title Bar */}
        <header className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-8 border-b border-slate-200">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 bg-black rounded flex items-center justify-center shrink-0 shadow-xs">
              <div className="w-5 h-5 border-2 border-white"></div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-slate-900 tracking-tight sm:text-2xl font-sans">
                  QuickQR
                </h1>
                <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Studio</span>
              </div>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Generate high-resolution, design-ready QR codes with custom styling and instant export.
              </p>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-black text-white text-xs font-bold rounded-full select-none">
            <Sparkles className="w-3.5 h-3.5 text-slate-300" />
            Clean Minimalism Edition
          </div>
        </header>

        {/* Main Grid Workspace */}
        <main className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Panel: Content Type Configurations & History */}
          <div className="lg:col-span-5 space-y-8 flex flex-col">
            <PresetTabs
              activeType={activeType}
              onTypeChange={setActiveType}
              onPayloadChange={handlePayloadChange}
              initialValues={initialFormValues}
            />

            <HistoryList
              items={history}
              onSelect={handleSelectHistoryItem}
              onDelete={handleDeleteHistoryItem}
              onClearAll={handleClearHistory}
            />
          </div>

          {/* Right Panel: Customizer Options & Preview Rendering */}
          <div className="lg:col-span-7">
            <QRPreview
              value={payload.value}
              config={config}
              onConfigChange={handleConfigChange}
              onSaveToHistory={handleSaveToHistory}
            />
          </div>
        </main>

        {/* Compact, Clean Footer */}
        <footer className="pt-8 border-t border-slate-200/60 text-center">
          <p className="text-xs text-slate-400 font-medium select-none tracking-wide">
            Secure client-side processing. Your inputs and customized brand assets never leave your browser.
          </p>
        </footer>
      </div>
    </div>
  );
}
