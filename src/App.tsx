import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, FolderPlus, RotateCcw } from 'lucide-react';
import {
  BIRD_CATEGORIES,
  BirdSpecies,
  CategoryFilter,
  formatYearsRange,
  getFeaturedPhotos,
} from './types/bird';
import {
  deleteSpeciesById,
  initDbAndLoadSpecies,
  replaceAllSpecies,
  restoreSampleSpecies,
  saveSpecies,
} from './lib/db';
import { fetchGeneratedBirdGuide } from './lib/folderScanner';
import {
  exportBackupJson,
  exportShareableWebBook,
  parseBackupJsonFile,
} from './lib/exportUtils';
import { Header } from './components/Header';
import { HeroSpotlight } from './components/HeroSpotlight';
import { SpeciesCard } from './components/SpeciesCard';
import { SpeciesDetailView } from './components/SpeciesDetailView';
import { ImportFolderModal } from './components/ImportFolderModal';
import { SwapPhotosModal } from './components/SwapPhotosModal';
import { Toast, ToastMessage } from './components/Toast';

const ALL_TABS: CategoryFilter[] = ['All Species', ...BIRD_CATEGORIES];

export default function App() {
  const [speciesList, setSpeciesList] = useState<BirdSpecies[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('All Species');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpeciesId, setSelectedSpeciesId] = useState<string | null>(null);
  const [spotlightId, setSpotlightId] = useState<string | null>(null);

  const [importModalOpen, setImportModalOpen] = useState(false);
  const [swapModalOpen, setSwapModalOpen] = useState(false);
  const [isExportingBook, setIsExportingBook] = useState(false);
  const [isRefreshingGuide, setIsRefreshingGuide] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = (type: ToastMessage['type'], text: string) => {
    setToast({ id: `${Date.now()}`, type, text });
  };

  useEffect(() => {
    let active = true;
    initDbAndLoadSpecies()
      .then((loaded) => {
        if (!active) return;
        setSpeciesList(loaded);
        if (loaded.length > 0) {
          // Default spotlight to Yellow Warbler or first bird in collection
          const preferred =
            loaded.find((b) => b.id === 'sample-yellow-warbler') || loaded[0];
          setSpotlightId(preferred.id);
        }
      })
      .catch((err) => {
        console.error('Failed to load IndexedDB:', err);
        if (active) {
          showToast('error', 'Could not open local browser database.');
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const selectedSpecies = useMemo(
    () => speciesList.find((b) => b.id === selectedSpeciesId) || null,
    [speciesList, selectedSpeciesId]
  );

  const spotlightSpecies = useMemo(() => {
    if (speciesList.length === 0) return null;
    return speciesList.find((b) => b.id === spotlightId) || speciesList[0];
  }, [speciesList, spotlightId]);

  const totalFeaturedPhotos = useMemo(
    () => speciesList.reduce((acc, b) => acc + getFeaturedPhotos(b).length, 0),
    [speciesList]
  );

  const filteredSpecies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return speciesList.filter((bird) => {
      if (activeCategory !== 'All Species' && bird.category !== activeCategory) {
        return false;
      }
      if (!q) return true;

      const locations = bird.photos.map((p) => p.location).join(' ');
      const years = [...bird.yearsSeen, ...bird.photos.map((p) => p.year)].join(' ');
      const haystack = [
        bird.commonName,
        bird.scientificName,
        bird.category,
        formatYearsRange(bird.yearsSeen),
        locations,
        years,
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [speciesList, activeCategory, searchQuery]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { 'All Species': speciesList.length };
    for (const cat of BIRD_CATEGORIES) {
      counts[cat] = speciesList.filter((b) => b.category === cat).length;
    }
    return counts;
  }, [speciesList]);

  const handleOpenSpecies = (species: BirdSpecies) => {
    setSelectedSpeciesId(species.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSurpriseMe = () => {
    if (speciesList.length <= 1) return;
    const candidates = speciesList.filter((b) => b.id !== spotlightSpecies?.id);
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    if (pick) {
      setSpotlightId(pick.id);
    }
  };

  const handleSaveSpecies = async (updated: BirdSpecies) => {
    await saveSpecies(updated);
    setSpeciesList((prev) => {
      const exists = prev.some((b) => b.id === updated.id);
      const next = exists
        ? prev.map((b) => (b.id === updated.id ? updated : b))
        : [...prev, updated];
      return next.sort((a, b) => a.commonName.localeCompare(b.commonName));
    });
  };

  const handleDeleteSpecies = async (id: string) => {
    const target = speciesList.find((b) => b.id === id);
    await deleteSpeciesById(id);
    setSpeciesList((prev) => prev.filter((b) => b.id !== id));
    if (selectedSpeciesId === id) {
      setSelectedSpeciesId(null);
    }
    showToast('info', `Removed ${target?.commonName || 'species'} from your archive.`);
  };

  const handleRefreshGuide = async (bird: BirdSpecies) => {
    setIsRefreshingGuide(true);
    try {
      const guide = await fetchGeneratedBirdGuide(bird.commonName);
      const updated: BirdSpecies = {
        ...bird,
        scientificName: guide.scientificName,
        category: guide.category,
        sizeSilhouette: guide.sizeSilhouette,
        plumageVariations: guide.plumageVariations,
        callsAndSongs: {
          ...guide.callsAndSongs,
          customMediaUrl: bird.callsAndSongs.customMediaUrl,
          customMediaLabel: bird.callsAndSongs.customMediaLabel,
        },
        fieldMarks: guide.fieldMarks,
        lookAlikes: guide.lookAlikes,
        habitatAndFeeder: guide.habitatAndFeeder,
        funFacts: guide.funFacts,
        updatedAt: new Date().toISOString(),
      };
      await handleSaveSpecies(updated);
      showToast('success', `Updated field guide notes for ${bird.commonName}.`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not update field guide.';
      showToast('error', msg);
    } finally {
      setIsRefreshingGuide(false);
    }
  };

  const handleExportBackup = async () => {
    try {
      await exportBackupJson(speciesList);
      showToast('success', `Exported JSON backup with ${speciesList.length} species.`);
    } catch {
      showToast('error', 'Failed to export JSON backup.');
    }
  };

  const handleImportBackupFile = async (file: File) => {
    try {
      const imported = await parseBackupJsonFile(file);
      await replaceAllSpecies(imported);
      const sorted = imported.slice().sort((a, b) => a.commonName.localeCompare(b.commonName));
      setSpeciesList(sorted);
      setSelectedSpeciesId(null);
      if (sorted[0]) setSpotlightId(sorted[0].id);
      showToast(
        'success',
        `Restored ${sorted.length} ${sorted.length === 1 ? 'species' : 'species'} from JSON backup.`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not read backup JSON file.';
      showToast('error', msg);
    }
  };

  const handleExportWebBook = async () => {
    if (speciesList.length === 0) {
      showToast('info', 'Add at least one bird species before exporting your Web Book.');
      return;
    }
    setIsExportingBook(true);
    try {
      await exportShareableWebBook(speciesList);
      showToast(
        'success',
        'Downloaded standalone Shareable Web Book (.html) with all photos and notes embedded.'
      );
    } catch {
      showToast('error', 'Failed to generate Shareable Web Book.');
    } finally {
      setIsExportingBook(false);
    }
  };

  const handleRestoreSamples = async () => {
    const restored = await restoreSampleSpecies();
    setSpeciesList(restored);
    if (restored[0]) setSpotlightId(restored[0].id);
    showToast('success', 'Restored the 6 sample bird species.');
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (value.trim() && selectedSpeciesId) {
      setSelectedSpeciesId(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F5] text-[#1C2420]">
      <Header
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        onGoHome={() => {
          setSelectedSpeciesId(null);
          setActiveCategory('All Species');
          setSearchQuery('');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenImportFolder={() => setImportModalOpen(true)}
        onExportBackup={handleExportBackup}
        onImportBackupFile={handleImportBackupFile}
        onExportWebBook={handleExportWebBook}
        isExportingBook={isExportingBook}
      />

      <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-7 pb-16">
        {isLoading ? (
          <div className="py-24 text-center space-y-3">
            <p className="font-serif text-xl text-[#142D22]">Opening your field guide archive…</p>
            <p className="text-sm text-[#616E68]">Loading curated photography from IndexedDB.</p>
          </div>
        ) : selectedSpecies ? (
          <SpeciesDetailView
            key={selectedSpecies.id}
            species={selectedSpecies}
            onBack={() => setSelectedSpeciesId(null)}
            onUpdateSpecies={handleSaveSpecies}
            onDeleteSpecies={handleDeleteSpecies}
            onOpenSwapPhotos={() => setSwapModalOpen(true)}
            onRefreshGuide={handleRefreshGuide}
            isRefreshingGuide={isRefreshingGuide}
          />
        ) : (
          <>
            {/* Hero Spotlight */}
            {spotlightSpecies && !searchQuery.trim() && (
              <HeroSpotlight
                species={spotlightSpecies}
                totalSpeciesCount={speciesList.length}
                totalPhotosCount={totalFeaturedPhotos}
                onOpenSpecies={handleOpenSpecies}
                onSurpriseMe={handleSurpriseMe}
              />
            )}

            {/* Interactive Field-Guide Category Tabs */}
            <nav
              aria-label="Field guide bird categories"
              className="border-b border-[#E5DFD3] pb-3.5 mb-9 flex items-center gap-1.5 overflow-x-auto scrollbar-subtle"
            >
              {ALL_TABS.map((category) => {
                const isActive = activeCategory === category;
                const count = categoryCounts[category] ?? 0;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setActiveCategory(category)}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-[#1E3F31] text-white'
                        : 'text-[#46544E] hover:text-[#142D22] hover:bg-[#F1ECE2]'
                    }`}
                  >
                    <span>{category}</span>
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        isActive ? 'text-white/75' : 'text-[#818D87]'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </nav>

            {/* Search Context Banner */}
            {searchQuery.trim() && (
              <div className="mb-7 flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-serif text-2xl text-[#142D22]">
                  Search results for “{searchQuery.trim()}”
                </h2>
                <p className="font-mono text-xs text-[#616E68] tabular-nums">
                  {filteredSpecies.length}{' '}
                  {filteredSpecies.length === 1 ? 'species found' : 'species found'}
                </p>
              </div>
            )}

            {/* Collection Shelves or Filtered Grid */}
            {speciesList.length === 0 ? (
              <div className="bg-white border border-[#E5DFD3] rounded-2xl p-12 text-center max-w-xl mx-auto my-10 space-y-4">
                <h2 className="font-serif text-2xl text-[#142D22]">Your Field Guide Is Empty</h2>
                <p className="text-sm text-[#55625C] leading-relaxed">
                  Import a folder of John’s bird photographs from your computer, or restore the 6
                  sample species to explore the shelves.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setImportModalOpen(true)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1E3F31] hover:bg-[#142D22] text-white text-sm font-medium cursor-pointer"
                  >
                    <FolderPlus className="w-4 h-4" />
                    <span>Import Bird Folder</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleRestoreSamples}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#F3EFE7] hover:bg-[#E7E0D3] text-[#1C2420] text-sm font-medium cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4 text-[#1E3F31]" />
                    <span>Restore 6 Sample Birds</span>
                  </button>
                </div>
              </div>
            ) : filteredSpecies.length === 0 ? (
              <div className="bg-white border border-[#E5DFD3] rounded-2xl p-12 text-center max-w-lg mx-auto my-8 space-y-3">
                <p className="font-serif text-xl text-[#142D22]">No matching species</p>
                <p className="text-sm text-[#55625C]">
                  Try searching by common name, scientific name, sighting year, or location.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setActiveCategory('All Species');
                  }}
                  className="mt-2 px-4 py-2 rounded-lg bg-[#F3EFE7] hover:bg-[#E7E0D3] text-sm font-medium text-[#1C2420] cursor-pointer"
                >
                  Clear Filters
                </button>
              </div>
            ) : activeCategory === 'All Species' && !searchQuery.trim() ? (
              /* Visual Category Shelves */
              <div className="space-y-14">
                {BIRD_CATEGORIES.map((category) => {
                  const shelfBirds = filteredSpecies.filter((b) => b.category === category);
                  if (shelfBirds.length === 0) return null;

                  return (
                    <section key={category} aria-labelledby={`shelf-${category}`}>
                      <div className="flex items-baseline justify-between gap-4 pb-3 mb-6 border-b border-[#E5DFD3]">
                        <div className="flex items-baseline gap-3 min-w-0">
                          <h2
                            id={`shelf-${category}`}
                            className="font-serif text-2xl sm:text-[1.65rem] font-medium text-[#142D22] truncate"
                          >
                            {category}
                          </h2>
                          <span className="font-mono text-xs text-[#6B7872] tabular-nums shrink-0">
                            {shelfBirds.length}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveCategory(category)}
                          className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-[#1E3F31] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <span>View shelf</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {shelfBirds.map((bird) => (
                          <SpeciesCard
                            key={bird.id}
                            species={bird}
                            onSelect={handleOpenSpecies}
                          />
                        ))}
                      </div>
                    </section>
                  );
                })}
              </div>
            ) : (
              /* Single-Category or Search Results Gallery Grid */
              <section>
                {!searchQuery.trim() && (
                  <div className="flex items-baseline justify-between gap-4 pb-3 mb-6 border-b border-[#E5DFD3]">
                    <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#142D22]">
                      {activeCategory}
                    </h2>
                    <span className="font-mono text-xs text-[#6B7872] tabular-nums">
                      {filteredSpecies.length}{' '}
                      {filteredSpecies.length === 1 ? 'species' : 'species'}
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredSpecies.map((bird) => (
                    <SpeciesCard
                      key={bird.id}
                      species={bird}
                      onSelect={handleOpenSpecies}
                      showCategory={Boolean(searchQuery.trim())}
                    />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#E5DFD3] bg-[#F6F2EA]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#5A6761]">
          <p>
            <span className="font-serif text-sm text-[#142D22] font-medium">
              Wings Through the Lens
            </span>
            <span className="mx-2 text-[#C2B9A7]" aria-hidden="true">
              ·
            </span>
            Photography © John Mok · Field Notes &amp; Guide by Jen
          </p>
          <p className="font-mono tabular-nums">
            Stored locally in IndexedDB · {speciesList.length} species · {totalFeaturedPhotos}{' '}
            curated photos
          </p>
        </div>
      </footer>

      {/* Import Bird Folder Modal */}
      {importModalOpen && (
        <ImportFolderModal
          existingSpecies={speciesList}
          onClose={() => setImportModalOpen(false)}
          onImportSpecies={handleSaveSpecies}
          onComplete={(msg) => showToast('success', msg)}
        />
      )}

      {/* Swap Featured Photos Modal */}
      {swapModalOpen && selectedSpecies && (
        <SwapPhotosModal
          species={selectedSpecies}
          onClose={() => setSwapModalOpen(false)}
          onSave={async (updated) => {
            await handleSaveSpecies(updated);
            showToast('success', `Saved featured gallery for ${updated.commonName}.`);
          }}
        />
      )}

      {/* Toast Notifications */}
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
