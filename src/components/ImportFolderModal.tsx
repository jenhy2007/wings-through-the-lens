import { useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FolderOpen,
  Loader2,
  X,
} from 'lucide-react';
import { BirdSpecies } from '../types/bird';
import {
  FolderScanSummary,
  ScannedSpeciesFolder,
  buildNewBirdSpecies,
  curateAndCompressSpeciesPhotos,
  fetchGeneratedBirdGuide,
  scanFilesIntoSpeciesGroups,
} from '../lib/folderScanner';

interface ImportFolderModalProps {
  existingSpecies: BirdSpecies[];
  onClose: () => void;
  onImportSpecies: (species: BirdSpecies) => Promise<void>;
  onComplete: (summaryText: string) => void;
}

interface EditableGroup extends ScannedSpeciesFolder {
  selected: boolean;
  customName: string;
}

interface ProcessLogItem {
  name: string;
  status: 'pending' | 'curating' | 'generating' | 'done' | 'error';
  detail?: string;
}

export function ImportFolderModal({
  existingSpecies,
  onClose,
  onImportSpecies,
  onComplete,
}: ImportFolderModalProps) {
  const folderInputRef = useRef<HTMLInputElement>(null);
  const [targetPhotoCount, setTargetPhotoCount] = useState(8);
  const [defaultLocation, setDefaultLocation] = useState('');
  const [scanSummary, setScanSummary] = useState<FolderScanSummary | null>(null);
  const [groups, setGroups] = useState<EditableGroup[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progressIndex, setProgressIndex] = useState(0);
  const [progressTotal, setProgressTotal] = useState(0);
  const [processLog, setProcessLog] = useState<ProcessLogItem[]>([]);
  const [scanError, setScanError] = useState<string | null>(null);

  const handleFolderSelected = (files: FileList | null) => {
    setScanError(null);
    if (!files || files.length === 0) return;

    const summary = scanFilesIntoSpeciesGroups(files);
    if (summary.groups.length === 0) {
      setScanSummary(summary);
      setGroups([]);
      setScanError(
        summary.totalRawSkipped > 0
          ? `Found ${summary.totalRawSkipped} RAW camera files, which are automatically skipped, and 0 web images (.jpg, .jpeg, .png, .webp).`
          : 'No supported web images (.jpg, .jpeg, .png, .webp) were found in that folder.'
      );
      return;
    }

    setScanSummary(summary);
    setGroups(
      summary.groups.map((g) => ({
        ...g,
        selected: true,
        customName: g.displayName,
      }))
    );
  };

  const findExistingMatch = (name: string): BirdSpecies | undefined => {
    const normalized = name.trim().toLowerCase();
    return existingSpecies.find((s) => s.commonName.trim().toLowerCase() === normalized);
  };

  const handleStartImport = async () => {
    const selectedGroups = groups.filter((g) => g.selected && g.customName.trim());
    if (selectedGroups.length === 0) return;

    setIsProcessing(true);
    setProgressTotal(selectedGroups.length);
    setProgressIndex(0);
    setProcessLog(
      selectedGroups.map((g) => ({
        name: g.customName.trim(),
        status: 'pending',
      }))
    );

    let successCount = 0;
    let errorCount = 0;

    for (let i = 0; i < selectedGroups.length; i++) {
      const group = selectedGroups[i];
      const speciesName = group.customName.trim();
      setProgressIndex(i + 1);

      setProcessLog((prev) =>
        prev.map((item, idx) =>
          idx === i
            ? {
                ...item,
                status: 'curating',
                detail: `Scanning ${group.files.length} images & selecting top ${targetPhotoCount}…`,
              }
            : item
        )
      );

      try {
        const curated = await curateAndCompressSpeciesPhotos(
          group.files,
          targetPhotoCount,
          defaultLocation.trim() || 'Field Sighting'
        );

        const existing = findExistingMatch(speciesName);

        if (existing) {
          // Merge new photos and years into existing species while preserving Jen's notes
          const combinedYears = Array.from(
            new Set([...existing.yearsSeen, ...curated.yearsSeen])
          ).sort((a, b) => a - b);

          const demotedOld = existing.photos.map((p) => ({ ...p, isFeatured: false }));
          const mergedPhotos = [...curated.photos, ...demotedOld];
          const firstFeatured = mergedPhotos.find((p) => p.isFeatured) || mergedPhotos[0];

          await onImportSpecies({
            ...existing,
            yearsSeen: combinedYears,
            photos: mergedPhotos,
            coverPhotoId: firstFeatured?.id || existing.coverPhotoId,
            updatedAt: new Date().toISOString(),
          });

          setProcessLog((prev) =>
            prev.map((item, idx) =>
              idx === i
                ? {
                    ...item,
                    status: 'done',
                    detail: `Merged ${curated.photos.filter((p) => p.isFeatured).length} curated photos into existing species`,
                  }
                : item
            )
          );
          successCount++;
        } else {
          setProcessLog((prev) =>
            prev.map((item, idx) =>
              idx === i
                ? {
                    ...item,
                    status: 'generating',
                    detail: 'Auto-generating field guide & category with Gemini…',
                  }
                : item
            )
          );

          const guide = await fetchGeneratedBirdGuide(speciesName);
          const newSpecies = buildNewBirdSpecies(guide, curated.photos, curated.yearsSeen);
          await onImportSpecies(newSpecies);

          setProcessLog((prev) =>
            prev.map((item, idx) =>
              idx === i
                ? {
                    ...item,
                    status: 'done',
                    detail: `Added to ${guide.category} (${curated.photos.filter((p) => p.isFeatured).length} photos)`,
                  }
                : item
            )
          );
          successCount++;

          // Polite sequential pacing delay between Gemini API calls to stay well within free-tier RPM limits
          if (i < selectedGroups.length - 1) {
            await new Promise((resolve) => setTimeout(resolve, 1500));
          }
        }
      } catch (err) {
        errorCount++;
        const msg = err instanceof Error ? err.message : 'Import failed';
        setProcessLog((prev) =>
          prev.map((item, idx) =>
            idx === i ? { ...item, status: 'error', detail: msg } : item
          )
        );
      }
    }

    setIsProcessing(false);
    if (successCount > 0 && errorCount === 0) {
      onComplete(
        `Imported ${successCount} ${successCount === 1 ? 'species' : 'species'} into your IndexedDB archive.`
      );
      onClose();
    } else if (successCount > 0) {
      onComplete(`Imported ${successCount} species (${errorCount} had errors — review details).`);
    }
  };

  const selectedCount = groups.filter((g) => g.selected).length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="import-folder-title"
      className="fixed inset-0 z-50 bg-[#0F1713]/65 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-[#FBF9F5] border border-[#DED7C8] rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-xl">
        {/* Modal Header */}
        <div className="px-6 py-5 bg-white border-b border-[#E5DFD3] flex items-center justify-between gap-4">
          <div>
            <h2 id="import-folder-title" className="font-serif text-xl sm:text-2xl text-[#142D22]">
              Import Bird Folder
            </h2>
            <p className="text-xs sm:text-sm text-[#55625C] mt-0.5">
              Select a single bird folder or a parent folder with multiple species subfolders.
            </p>
          </div>
          {!isProcessing && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close import modal"
              className="p-2 rounded-lg text-[#55625C] hover:bg-[#F3EFE7] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Folder Picker Drop/Trigger */}
          {!isProcessing && (
            <div className="bg-white border border-dashed border-[#C7BFA9] rounded-xl p-6 text-center space-y-3">
              <div className="w-11 h-11 rounded-xl bg-[#EBF1EE] text-[#1E3F31] flex items-center justify-center mx-auto">
                <FolderOpen className="w-5 h-5" strokeWidth={1.8} />
              </div>
              <div>
                <p className="text-sm font-medium text-[#1C2420]">
                  Choose a bird photo folder from your computer
                </p>
                <p className="text-xs text-[#616E68] mt-1">
                  Automatically ignores RAW files (.nef, .cr2, .arw, .dng) and compresses only your
                  selected Top {targetPhotoCount} web images (max 1000px JPEG, 85% quality).
                </p>
              </div>
              <button
                type="button"
                onClick={() => folderInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1E3F31] hover:bg-[#142D22] text-white text-sm font-medium transition-colors cursor-pointer"
              >
                <FolderOpen className="w-4 h-4" />
                <span>{scanSummary ? 'Choose Different Folder' : 'Select Folder…'}</span>
              </button>

              <input
                ref={folderInputRef}
                type="file"
                multiple
                {...({ webkitdirectory: '', directory: '' } as Record<string, string>)}
                onChange={(e) => handleFolderSelected(e.target.files)}
                className="hidden"
              />
            </div>
          )}

          {/* Settings Row */}
          {!isProcessing && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white border border-[#E5DFD3] rounded-xl p-4">
              <div>
                <div className="flex items-center justify-between text-xs font-medium text-[#1C2420] mb-2">
                  <span>Auto-select distinct photos per bird</span>
                  <span className="font-mono text-[#1E3F31] tabular-nums">
                    Top {targetPhotoCount}
                  </span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={10}
                  step={1}
                  value={targetPhotoCount}
                  onChange={(e) => setTargetPhotoCount(Number(e.target.value))}
                  className="w-full accent-[#1E3F31] cursor-pointer"
                />
                <div className="flex justify-between font-mono text-[11px] text-[#78847E] mt-1 tabular-nums">
                  <span>5</span>
                  <span>8 (default)</span>
                  <span>10</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1C2420] mb-2">
                  Default Location Label (optional)
                </label>
                <input
                  type="text"
                  value={defaultLocation}
                  onChange={(e) => setDefaultLocation(e.target.value)}
                  placeholder="e.g., Point Reyes, CA"
                  className="w-full px-3 py-2 rounded-lg bg-[#FBF9F5] border border-[#DED7C8] text-sm focus:outline-none focus:border-[#1E3F31]"
                />
              </div>
            </div>
          )}

          {scanError && (
            <div className="p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B] flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{scanError}</span>
            </div>
          )}

          {/* Scan Summary & Detected Species Folders */}
          {scanSummary && groups.length > 0 && !isProcessing && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#55625C]">
                <span className="font-medium text-[#142D22]">
                  Detected {groups.length} {groups.length === 1 ? 'species folder' : 'species folders'}
                </span>
                <span className="font-mono tabular-nums">
                  {scanSummary.totalWebImages} web images
                  {scanSummary.totalRawSkipped > 0 &&
                    ` · ${scanSummary.totalRawSkipped} RAW files ignored`}
                </span>
              </div>

              <div className="bg-white border border-[#E5DFD3] rounded-xl divide-y divide-[#EFEAE0] max-h-60 overflow-y-auto">
                {groups.map((g, idx) => {
                  const existing = findExistingMatch(g.customName);
                  return (
                    <div key={g.folderKey} className="p-3.5 flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={g.selected}
                        onChange={(e) =>
                          setGroups((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, selected: e.target.checked } : item
                            )
                          )
                        }
                        className="w-4 h-4 accent-[#1E3F31] rounded cursor-pointer"
                      />
                      <input
                        type="text"
                        value={g.customName}
                        onChange={(e) =>
                          setGroups((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, customName: e.target.value } : item
                            )
                          )
                        }
                        aria-label="Species name"
                        className="flex-1 px-2.5 py-1 rounded-md border border-transparent hover:border-[#DED7C8] focus:border-[#1E3F31] focus:bg-[#FBF9F5] focus:outline-none text-sm font-medium text-[#1C2420]"
                      />
                      <div className="text-right shrink-0">
                        <span className="font-mono text-xs text-[#55625C] tabular-nums block">
                          {g.files.length} web {g.files.length === 1 ? 'image' : 'images'}
                        </span>
                        {existing && (
                          <span className="text-[11px] text-[#1E3F31]">
                            Merges with existing
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Sequential Progress View */}
          {processLog.length > 0 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs sm:text-sm font-medium text-[#142D22]">
                  <span>
                    {isProcessing
                      ? `Processing species ${progressIndex} of ${progressTotal}…`
                      : 'Import finished'}
                  </span>
                  <span className="font-mono tabular-nums">
                    {Math.round((progressIndex / Math.max(1, progressTotal)) * 100)}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#E5DFD3] overflow-hidden">
                  <div
                    className="h-full bg-[#1E3F31] transition-all duration-300"
                    style={{
                      width: `${Math.round((progressIndex / Math.max(1, progressTotal)) * 100)}%`,
                    }}
                  />
                </div>
              </div>

              <div className="bg-white border border-[#E5DFD3] rounded-xl divide-y divide-[#EFEAE0] max-h-60 overflow-y-auto">
                {processLog.map((item, idx) => (
                  <div key={idx} className="px-4 py-3 flex items-start gap-3">
                    <div className="mt-0.5 shrink-0">
                      {item.status === 'done' && (
                        <CheckCircle2 className="w-4 h-4 text-[#1E3F31]" />
                      )}
                      {item.status === 'error' && (
                        <AlertCircle className="w-4 h-4 text-[#991B1B]" />
                      )}
                      {(item.status === 'curating' || item.status === 'generating') && (
                        <Loader2 className="w-4 h-4 text-[#1E3F31] animate-spin" />
                      )}
                      {item.status === 'pending' && (
                        <span className="block w-4 h-4 rounded-full border border-[#C7BFA9]" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-[#1C2420]">{item.name}</p>
                      {item.detail && (
                        <p
                          className={`text-xs mt-0.5 ${
                            item.status === 'error' ? 'text-[#991B1B]' : 'text-[#616E68]'
                          }`}
                        >
                          {item.detail}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-white border-t border-[#E5DFD3] flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isProcessing}
            className="px-4 py-2 rounded-lg text-sm font-medium text-[#55625C] hover:bg-[#F3EFE7] cursor-pointer disabled:opacity-40"
          >
            {isProcessing ? 'Working…' : 'Close'}
          </button>

          {!isProcessing && groups.length > 0 && (
            <button
              type="button"
              onClick={handleStartImport}
              disabled={selectedCount === 0}
              className="px-5 py-2 rounded-lg bg-[#1E3F31] hover:bg-[#142D22] text-white text-sm font-medium transition-colors cursor-pointer disabled:opacity-40"
            >
              Import {selectedCount} {selectedCount === 1 ? 'Species' : 'Species'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
