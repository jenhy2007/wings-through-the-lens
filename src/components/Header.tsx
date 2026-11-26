import { useRef, useState } from 'react';
import {
  BookOpen,
  Download,
  FolderPlus,
  Menu,
  Search,
  Upload,
  X,
} from 'lucide-react';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onGoHome: () => void;
  onOpenImportFolder: () => void;
  onExportBackup: () => void;
  onImportBackupFile: (file: File) => void;
  onExportWebBook: () => void;
  isExportingBook: boolean;
}

export function Header({
  searchQuery,
  onSearchChange,
  onGoHome,
  onOpenImportFolder,
  onExportBackup,
  onImportBackupFile,
  onExportWebBook,
  isExportingBook,
}: HeaderProps) {
  const backupInputRef = useRef<HTMLInputElement>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleBackupInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportBackupFile(file);
    }
    e.target.value = '';
  };

  return (
    <header className="sticky top-0 z-30 bg-[#FBF9F5]/95 backdrop-blur-md border-b border-[#E5DFD3]">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={onGoHome}
          className="font-serif text-lg sm:text-xl font-semibold tracking-tight text-[#142D22] hover:text-[#1E3F31] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3F31] rounded"
        >
          Wings Through the Lens
        </button>

        {/* Zone 2: Smart Search Bar + Desktop Archive Utilities */}
        <div className="hidden md:flex items-center gap-6 flex-1 justify-end min-w-0">
          <div className="relative flex-1 max-w-sm">
            <Search
              className="w-4 h-4 text-[#6B7872] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.8}
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search bird, Latin name, place, or year…"
              aria-label="Search birds by name, scientific name, category, location, or year"
              className="w-full h-9 pl-10 pr-8 rounded-lg bg-white border border-[#DED7C8] text-sm text-[#1C2420] placeholder:text-[#78847E] focus:outline-none focus:border-[#1E3F31] focus:ring-2 focus:ring-[#1E3F31]/12 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-[#6B7872] hover:text-[#1C2420]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <nav
            aria-label="Archive and sharing tools"
            className="hidden xl:flex items-center gap-5 text-sm font-medium text-[#46544E]"
          >
            <button
              type="button"
              onClick={onExportBackup}
              className="inline-flex items-center gap-1.5 hover:text-[#142D22] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span>Export JSON</span>
            </button>
            <button
              type="button"
              onClick={() => backupInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 hover:text-[#142D22] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span>Import JSON</span>
            </button>
            <button
              type="button"
              onClick={onExportWebBook}
              disabled={isExportingBook}
              className="inline-flex items-center gap-1.5 hover:text-[#142D22] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
            >
              <BookOpen className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span>{isExportingBook ? 'Building Book…' : 'Export Web Book'}</span>
            </button>
          </nav>
        </div>

        {/* Zone 3: Primary Action + Compact Menu Toggle on <XL screens */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenImportFolder}
            className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-lg bg-[#1E3F31] hover:bg-[#142D22] text-white text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3F31]"
          >
            <FolderPlus className="w-4 h-4 shrink-0" strokeWidth={1.8} />
            <span>Import Bird Folder</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Open backup, sharing, and search menu"
            aria-expanded={mobileMenuOpen}
            className="xl:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#DED7C8] bg-white text-[#1C2420] hover:bg-[#F3EFE7] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Collapsible utility panel for tablet/mobile & narrow laptops */}
      {mobileMenuOpen && (
        <div className="xl:hidden border-t border-[#E5DFD3] bg-[#FBF9F5] px-4 sm:px-6 py-4 space-y-3">
          <div className="md:hidden relative">
            <Search
              className="w-4 h-4 text-[#6B7872] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.8}
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search bird, Latin name, place, or year…"
              className="w-full h-10 pl-10 pr-8 rounded-lg bg-white border border-[#DED7C8] text-sm text-[#1C2420] placeholder:text-[#78847E] focus:outline-none focus:border-[#1E3F31]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#6B7872]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onExportBackup();
              }}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-[#DED7C8] text-sm font-medium text-[#1C2420] hover:bg-[#F3EFE7] whitespace-nowrap cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#1E3F31]" strokeWidth={1.8} />
              <span>Export Backup (JSON)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                backupInputRef.current?.click();
              }}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-[#DED7C8] text-sm font-medium text-[#1C2420] hover:bg-[#F3EFE7] whitespace-nowrap cursor-pointer"
            >
              <Upload className="w-4 h-4 text-[#1E3F31]" strokeWidth={1.8} />
              <span>Import Backup (JSON)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onExportWebBook();
              }}
              disabled={isExportingBook}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-[#DED7C8] text-sm font-medium text-[#1C2420] hover:bg-[#F3EFE7] whitespace-nowrap cursor-pointer disabled:opacity-50"
            >
              <BookOpen className="w-4 h-4 text-[#1E3F31]" strokeWidth={1.8} />
              <span>{isExportingBook ? 'Building Web Book…' : 'Export Shareable Web Book (.html)'}</span>
            </button>
          </div>
        </div>
      )}

      <input
        ref={backupInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleBackupInputChange}
        className="hidden"
      />
    </header>
  );
}
