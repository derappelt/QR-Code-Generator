import React from 'react';
import { HistoryItem } from '../types';
import {
  Link as LinkIcon,
  Wifi,
  Contact as ContactIcon,
  MessageSquare,
  Mail,
  Phone,
  FileText,
  Clock,
  Trash2,
  ChevronRight,
  Download
} from 'lucide-react';

interface HistoryListProps {
  items: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

const TYPE_ICONS = {
  url: LinkIcon,
  wifi: Wifi,
  contact: ContactIcon,
  sms: MessageSquare,
  email: Mail,
  phone: Phone,
  text: FileText
};

export default function HistoryList({
  items,
  onSelect,
  onDelete,
  onClearAll
}: HistoryListProps) {
  const formatDate = (timestamp: number) => {
    try {
      return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return 'Recently';
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col h-full max-h-[480px]">
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-200/60 flex items-center justify-between bg-slate-50">
        <div className="flex items-center gap-2">
          <Clock className="w-3.5 h-3.5 text-black" />
          <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">
            History & Presets ({items.length})
          </h3>
        </div>
        {items.length > 0 && (
          <button
            id="btn-clear-history"
            onClick={onClearAll}
            className="text-xs font-bold uppercase tracking-wider text-rose-600 hover:text-rose-800 transition-colors flex items-center gap-1 cursor-pointer"
          >
            Clear All
          </button>
        )}
      </div>

      {/* History Items List */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-100 min-h-[160px]">
        {items.length === 0 ? (
          <div className="p-8 text-center text-slate-400">
            <Clock className="w-10 h-10 mx-auto mb-2.5 text-slate-300 stroke-[1.25]" />
            <p className="text-sm font-medium text-slate-500">No saved history yet</p>
            <p className="text-xs text-slate-400 mt-1">
              Your generated QR codes will appear here when you export them.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {items.map((item) => {
              const IconComponent = TYPE_ICONS[item.type] || FileText;
              return (
                <div
                  key={item.id}
                  className="group flex items-center justify-between p-4 hover:bg-slate-50 transition-all duration-200"
                >
                  {/* Selectable item content */}
                  <button
                    id={`history-apply-${item.id}`}
                    onClick={() => onSelect(item)}
                    className="flex-1 flex items-start gap-3.5 text-left cursor-pointer mr-2 min-w-0"
                  >
                    <div
                      className="p-2.5 rounded-xl shrink-0 transition-transform group-hover:scale-105 shadow-2xs"
                      style={{
                        backgroundColor: `${item.config.bgColor}`,
                        color: `${item.config.fgColor}`,
                        border: `1px solid ${item.config.fgColor}22`
                      }}
                    >
                      <IconComponent className="w-4 h-4" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h4 className="text-sm font-semibold text-slate-800 group-hover:text-black transition-colors truncate">
                        {item.title}
                      </h4>
                      <p className="text-xs text-slate-400 font-medium flex items-center gap-1.5 mt-0.5">
                        <span>{formatDate(item.timestamp)}</span>
                        <span>•</span>
                        <span className="font-mono bg-slate-100 px-1 py-0.2 rounded text-[10px] uppercase text-slate-500">
                          {item.config.errorCorrectionLevel}
                        </span>
                      </p>
                    </div>
                  </button>

                  {/* Actions (Apply, Delete) */}
                  <div className="flex items-center gap-1">
                    <button
                      id={`history-load-${item.id}`}
                      onClick={() => onSelect(item)}
                      title="Apply values"
                      className="p-1.5 text-slate-400 hover:text-black hover:bg-slate-100 rounded-lg transition-all cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <button
                      id={`history-delete-${item.id}`}
                      onClick={() => onDelete(item.id)}
                      title="Delete log"
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
