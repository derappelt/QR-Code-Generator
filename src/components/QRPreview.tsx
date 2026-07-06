import React, { useRef, useEffect, useState } from 'react';
import { QRConfig, PRESET_LOGOS } from '../types';
import { generateQRToCanvas, generateQRSVGString } from '../utils';
import {
  Download,
  Copy,
  Check,
  Palette,
  Sliders,
  Image as ImageIcon,
  Upload,
  RefreshCw,
  QrCode,
  AlertCircle
} from 'lucide-react';

interface QRPreviewProps {
  value: string;
  config: QRConfig;
  onConfigChange: (newConfig: Partial<QRConfig>) => void;
  onSaveToHistory: () => void;
}

const PRESET_PALETTES = [
  { name: 'Midnight', dark: '#000000', light: '#ffffff' },
  { name: 'Indigo Pulse', dark: '#4f46e5', light: '#ffffff' },
  { name: 'Emerald', dark: '#059669', light: '#ffffff' },
  { name: 'Crimson Rose', dark: '#e11d48', light: '#ffffff' },
  { name: 'Amethyst', dark: '#7c3aed', light: '#ffffff' },
  { name: 'Obsidian Gold', dark: '#1e293b', light: '#fef08a' },
  { name: 'Nordic Blue', dark: '#1e3a8a', light: '#f0f9ff' },
];

export default function QRPreview({
  value,
  config,
  onConfigChange,
  onSaveToHistory
}: QRPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [activeSettingsTab, setActiveSettingsTab] = useState<'style' | 'logo' | 'options'>('style');
  const [copyingImage, setCopyingImage] = useState(false);
  const [copyingText, setCopyingText] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [rendering, setRendering] = useState(false);

  // Re-render QR code whenever value, fgColor, bgColor, etc., changes
  useEffect(() => {
    if (!canvasRef.current || !value) return;

    setRendering(true);
    generateQRToCanvas(canvasRef.current, value, {
      fgColor: config.fgColor,
      bgColor: config.bgColor,
      errorCorrectionLevel: config.errorCorrectionLevel,
      margin: config.margin,
      size: config.size,
      logoUrl: config.logoUrl,
      logoSize: config.logoSize,
      logoPadding: config.logoPadding
    })
      .then(() => setRendering(false))
      .catch((err) => {
        console.error('Failed to render QR Code', err);
        setRendering(false);
      });
  }, [
    value,
    config.fgColor,
    config.bgColor,
    config.errorCorrectionLevel,
    config.margin,
    config.size,
    config.logoUrl,
    config.logoSize,
    config.logoPadding
  ]);

  // Copy raw payload text
  const handleCopyText = async () => {
    try {
      setCopyingText(true);
      await navigator.clipboard.writeText(value);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      console.error('Failed to copy text', err);
    } finally {
      setCopyingText(false);
    }
  };

  // Copy QR Code image to clipboard
  const handleCopyImage = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    try {
      setCopyingImage(true);
      canvas.toBlob(async (blob) => {
        if (!blob) return;
        try {
          await navigator.clipboard.write([
            new ClipboardItem({ 'image/png': blob })
          ]);
          setCopySuccess(true);
          setTimeout(() => setCopySuccess(false), 2000);
        } catch (err) {
          console.error('Modern clipboard image copy failed', err);
          alert('Could not copy image directly. Try downloading instead or using a modern browser.');
        }
      });
    } catch (err) {
      console.error('Blob conversion failed', err);
    } finally {
      setCopyingImage(false);
    }
  };

  // Download QR Code as PNG
  const handleDownloadPNG = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `qrcode_${Date.now()}.png`;
    link.href = dataUrl;
    link.click();
    onSaveToHistory();
  };

  // Download QR Code as SVG
  const handleDownloadSVG = async () => {
    try {
      const svgString = await generateQRSVGString(value, {
        fgColor: config.fgColor,
        bgColor: config.bgColor,
        errorCorrectionLevel: config.errorCorrectionLevel,
        margin: config.margin,
        size: config.size,
        logoUrl: config.logoUrl,
        logoSize: config.logoSize
      });

      const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.download = `qrcode_${Date.now()}.svg`;
      link.href = url;
      link.click();
      URL.revokeObjectURL(url);
      onSaveToHistory();
    } catch (err) {
      console.error('Failed to export SVG', err);
    }
  };

  // Logo file upload handler
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        onConfigChange({ logoUrl: event.target.result as string });
      }
    };
    reader.readAsDataURL(file);
  };

  const swapColors = () => {
    onConfigChange({
      fgColor: config.bgColor,
      bgColor: config.fgColor
    });
  };

  const payloadLength = value.length;
  const isPayloadLarge = payloadLength > 150;

  return (
    <div className="flex flex-col lg:grid lg:grid-cols-12 gap-6 w-full">
      {/* Left side: Canvas Preview Card */}
      <div className="lg:col-span-5 flex flex-col items-center bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-5 w-full text-center">
          Live Preview
        </h3>

        {/* Canvas Area with smooth border and relative loader */}
        <div className="relative p-6 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center w-full aspect-square max-w-[320px] transition-all overflow-hidden group">
          {rendering && (
            <div className="absolute inset-0 bg-slate-50/70 backdrop-blur-xs flex items-center justify-center z-10">
              <RefreshCw className="w-8 h-8 text-black animate-spin" />
            </div>
          )}
          {!value ? (
            <div className="text-center text-slate-400 p-4">
              <QrCode className="w-12 h-12 mx-auto mb-2 text-slate-300 stroke-[1.5]" />
              <p className="text-sm font-medium">Enter destination content to preview</p>
            </div>
          ) : (
            <canvas
              ref={canvasRef}
              id="qr-preview-canvas"
              className="w-full h-full object-contain rounded-lg shadow-xs transition-transform duration-300 group-hover:scale-[1.02]"
              style={{ maxWidth: '100%', maxHeight: '100%' }}
            />
          )}
        </div>

        {/* Technical Data Indicator */}
        {value && (
          <div className="mt-4 w-full px-3 py-2.5 bg-slate-50 border border-slate-200/60 rounded-xl flex items-center justify-between text-[11px] font-mono text-slate-500">
            <span>Grid: {config.size}px</span>
            <span>Length: {payloadLength}c</span>
            <span>EC Error: {config.errorCorrectionLevel}</span>
          </div>
        )}

        {/* Large Payload warning */}
        {value && isPayloadLarge && (
          <div className="mt-3 flex gap-2 p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 w-full">
            <AlertCircle className="w-4 h-4 shrink-0 text-slate-400 mt-0.5" />
            <div>
              <span className="font-semibold text-slate-800">High Density:</span> Scanning could be slower. We recommend keeping the error correction high and maximizing contrast.
            </div>
          </div>
        )}

        {/* Core Actions (PNG, SVG, Copy) */}
        {value && (
          <div className="mt-5 w-full space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <button
                id="btn-download-png"
                onClick={handleDownloadPNG}
                className="flex items-center justify-center gap-2 px-4 py-2.5 bg-black hover:bg-slate-900 text-white text-xs font-bold uppercase tracking-wider rounded-xl shadow-xs transition-all cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                PNG Image
              </button>
              <button
                id="btn-download-svg"
                onClick={handleDownloadSVG}
                className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 text-xs font-bold uppercase tracking-wider rounded-xl shadow-xs transition-all cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Vector SVG
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                id="btn-copy-image"
                onClick={handleCopyImage}
                disabled={copyingImage}
                className="flex items-center justify-center gap-2 px-3 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200/80 text-slate-700 text-[11px] font-medium rounded-xl transition-all cursor-pointer"
              >
                {copySuccess ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-slate-900" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-400" />
                    Copy Image
                  </>
                )}
              </button>
              <button
                id="btn-copy-payload"
                onClick={handleCopyText}
                disabled={copyingText}
                className="flex items-center justify-center gap-2 px-3 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200/80 text-slate-700 text-[11px] font-medium rounded-xl transition-all cursor-pointer"
              >
                {copySuccess ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-slate-900" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-400" />
                    Copy Raw
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Right side: Customization Panel Card */}
      <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 shadow-sm flex flex-col overflow-hidden">
        {/* Settings Sub-Tabs */}
        <div className="flex border-b border-slate-100 bg-slate-50 p-1.5 gap-1">
          <button
            id="subtab-style"
            onClick={() => setActiveSettingsTab('style')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-semibold transition-all rounded-xl cursor-pointer ${
              activeSettingsTab === 'style'
                ? 'bg-black text-white shadow-xs'
                : 'text-slate-500 hover:text-black hover:bg-slate-100'
            }`}
          >
            <Palette className="w-3.5 h-3.5" />
            Style & Colors
          </button>
          <button
            id="subtab-logo"
            onClick={() => setActiveSettingsTab('logo')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-semibold transition-all rounded-xl cursor-pointer ${
              activeSettingsTab === 'logo'
                ? 'bg-black text-white shadow-xs'
                : 'text-slate-500 hover:text-black hover:bg-slate-100'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            Logo Overlay
          </button>
          <button
            id="subtab-options"
            onClick={() => setActiveSettingsTab('options')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-semibold transition-all rounded-xl cursor-pointer ${
              activeSettingsTab === 'options'
                ? 'bg-black text-white shadow-xs'
                : 'text-slate-500 hover:text-black hover:bg-slate-100'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            Dimensions
          </button>
        </div>

        {/* Settings Body */}
        <div className="p-6 flex-1 overflow-y-auto min-h-[300px]">
          {activeSettingsTab === 'style' && (
            <div className="space-y-6">
              {/* Presets Grid */}
              <div>
                <span className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">
                  Curated Palettes
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {PRESET_PALETTES.map((p) => {
                    const isSelected = config.fgColor === p.dark && config.bgColor === p.light;
                    return (
                      <button
                        key={p.name}
                        onClick={() => onConfigChange({ fgColor: p.dark, bgColor: p.light })}
                        className={`flex items-center gap-2 p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'border-black ring-1 ring-black bg-slate-50'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex h-5 w-8 rounded overflow-hidden border border-slate-200 shrink-0">
                          <div className="flex-1" style={{ backgroundColor: p.dark }} />
                          <div className="flex-1" style={{ backgroundColor: p.light }} />
                        </div>
                        <span className="text-xs font-semibold text-slate-700 truncate">{p.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Picker Inputs */}
              <div>
                <div className="flex justify-between items-center mb-3">
                  <span className="block text-xs font-bold uppercase tracking-widest text-slate-400">
                    Custom Colors
                  </span>
                  {value && (
                    <button
                      onClick={swapColors}
                      className="text-xs font-semibold text-slate-600 hover:text-black flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" />
                      Swap Colors
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Foreground */}
                  <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-xl flex items-center justify-between gap-3">
                    <div>
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Foreground</span>
                      <span className="text-xs font-mono font-semibold text-slate-800">{config.fgColor.toUpperCase()}</span>
                    </div>
                    <input
                      id="input-fg-color"
                      type="color"
                      value={config.fgColor}
                      onChange={(e) => onConfigChange({ fgColor: e.target.value })}
                      className="w-10 h-10 rounded-lg border border-slate-200 cursor-pointer overflow-hidden outline-none bg-transparent shrink-0"
                    />
                  </div>

                  {/* Background */}
                  <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-xl flex items-center justify-between gap-3">
                    <div>
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Background</span>
                      <span className="text-xs font-mono font-semibold text-slate-800">{config.bgColor.toUpperCase()}</span>
                    </div>
                    <input
                      id="input-bg-color"
                      type="color"
                      value={config.bgColor}
                      onChange={(e) => onConfigChange({ bgColor: e.target.value })}
                      className="w-10 h-10 rounded-lg border border-slate-200 cursor-pointer overflow-hidden outline-none bg-transparent shrink-0"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSettingsTab === 'logo' && (
            <div className="space-y-6">
              {/* Preset Logos */}
              <div>
                <span className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">
                  Predefined Logos
                </span>
                <div className="flex flex-wrap gap-2">
                  {PRESET_LOGOS.map((logo) => {
                    const isSelected = config.logoUrl === logo.value;
                    return (
                      <button
                        key={logo.name}
                        onClick={() => onConfigChange({ logoUrl: logo.value })}
                        className={`px-3 py-2 rounded-xl border text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
                          isSelected
                            ? 'border-black ring-1 ring-black bg-slate-50 text-black font-semibold'
                            : 'border-slate-200 hover:border-slate-300 text-slate-600'
                        }`}
                      >
                        {logo.value && (
                          <img
                            src={logo.value}
                            alt={logo.name}
                            className="w-4 h-4 rounded-xs"
                            referrerPolicy="no-referrer"
                          />
                        )}
                        {logo.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Logo Upload */}
              <div>
                <span className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">
                  Upload Custom Logo
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-2 px-4 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Choose File
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                  {config.logoUrl && (
                    <button
                      onClick={() => onConfigChange({ logoUrl: null })}
                      className="text-xs text-rose-600 hover:text-rose-800 font-bold uppercase tracking-wider cursor-pointer"
                    >
                      Remove Logo
                    </button>
                  )}
                </div>
                <p className="mt-2 text-xs text-slate-400">
                  Recommended size: square image. Transparent PNG or SVG formats work best.
                </p>
              </div>

              {/* Logo Sizing sliders */}
              {config.logoUrl && (
                <div className="space-y-4 pt-4 border-t border-slate-200/60">
                  <div>
                    <div className="flex justify-between items-center text-xs font-semibold text-slate-500 mb-1.5">
                      <span>Logo Scale</span>
                      <span>{config.logoSize}%</span>
                    </div>
                    <input
                      id="range-logo-size"
                      type="range"
                      min="10"
                      max="30"
                      step="1"
                      value={config.logoSize}
                      onChange={(e) => onConfigChange({ logoSize: parseInt(e.target.value) })}
                      className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-black"
                    />
                    <p className="mt-1 text-[11px] text-slate-400">
                      We limit this to 30% max to ensure the QR scanner can still recover the obscured data.
                    </p>
                  </div>

                  <div>
                    <div className="flex justify-between items-center text-xs font-semibold text-slate-500 mb-1.5">
                      <span>Logo Margin (Background Padding)</span>
                      <span>{config.logoPadding}px</span>
                    </div>
                    <input
                      id="range-logo-padding"
                      type="range"
                      min="0"
                      max="12"
                      step="1"
                      value={config.logoPadding}
                      onChange={(e) => onConfigChange({ logoPadding: parseInt(e.target.value) })}
                      className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-black"
                    />
                    <p className="mt-1 text-[11px] text-slate-400">
                      Clears QR code patterns directly behind the logo overlay so it doesn't overlap weirdly.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeSettingsTab === 'options' && (
            <div className="space-y-6">
              {/* Size Slider */}
              <div>
                <div className="flex justify-between items-center text-xs font-semibold text-slate-500 mb-1.5">
                  <span>Output Dimensions</span>
                  <span>{config.size} × {config.size}px</span>
                </div>
                <input
                  id="range-qr-size"
                  type="range"
                  min="200"
                  max="600"
                  step="50"
                  value={config.size}
                  onChange={(e) => onConfigChange({ size: parseInt(e.target.value) })}
                  className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-black"
                />
              </div>

              {/* Margin Slider */}
              <div>
                <div className="flex justify-between items-center text-xs font-semibold text-slate-500 mb-1.5">
                  <span>Quiet Zone (Border Margin)</span>
                  <span>{config.margin} blocks</span>
                </div>
                <input
                  id="range-qr-margin"
                  type="range"
                  min="0"
                  max="10"
                  step="1"
                  value={config.margin}
                  onChange={(e) => onConfigChange({ margin: parseInt(e.target.value) })}
                  className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-black"
                />
                <p className="mt-1 text-[11px] text-slate-400">
                  A margin of 4 is standard to let scanners read the boundary borders clearly.
                </p>
              </div>

              {/* Error Correction Selection */}
              <div>
                <span className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">
                  Error Correction Level
                </span>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { level: 'L', label: 'Low (~7%)' },
                    { level: 'M', label: 'Medium (~15%)' },
                    { level: 'Q', label: 'Quartile (~25%)' },
                    { level: 'H', label: 'High (~30%)' }
                  ].map((ec) => {
                    const isSelected = config.errorCorrectionLevel === ec.level;
                    return (
                      <button
                        key={ec.level}
                        onClick={() => onConfigChange({ errorCorrectionLevel: ec.level as 'L' | 'M' | 'Q' | 'H' })}
                        className={`py-2 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                          isSelected
                            ? 'border-black ring-1 ring-black bg-slate-50 text-black font-semibold shadow-xs'
                            : 'border-slate-200 hover:border-slate-300 text-slate-600'
                        }`}
                      >
                        <div className="text-sm font-bold">{ec.level}</div>
                        <div className="text-[10px] text-slate-400 font-normal">{ec.label}</div>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2 text-xs text-slate-400">
                  Select <strong className="font-semibold text-slate-600">High (H)</strong> if you embed logos, or when encoding complex text strings, to ensure robust redundancy.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
