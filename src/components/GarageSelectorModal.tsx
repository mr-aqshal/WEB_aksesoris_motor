import React, { useMemo, useState } from 'react';
import { Bike, X, Check, RotateCcw } from 'lucide-react';
import { useStore } from '../context/StoreContext';

interface GarageSelectorModalProps {
  open: boolean;
  onClose: () => void;
  onApplied?: () => void;
}

export const GarageSelectorModal: React.FC<GarageSelectorModalProps> = ({
  open,
  onClose,
  onApplied,
}) => {
  const { motorcycleBrands, motorcycleModels, activeGarage, setActiveGarage, clearGarage, showToast } =
    useStore();

  const [brandId, setBrandId] = useState(activeGarage.brandId);
  const [modelId, setModelId] = useState(activeGarage.modelId);
  const [year, setYear] = useState(activeGarage.year);

  const modelsForBrand = useMemo(
    () => motorcycleModels.filter((m) => !brandId || m.brandId === brandId),
    [motorcycleModels, brandId]
  );

  const selectedModel = useMemo(
    () => motorcycleModels.find((m) => m.id === modelId),
    [motorcycleModels, modelId]
  );

  const yearOptions = useMemo(() => {
    if (!selectedModel) return [];
    const list: number[] = [];
    for (let y = selectedModel.yearEnd; y >= selectedModel.yearStart; y -= 1) {
      list.push(y);
    }
    return list;
  }, [selectedModel]);

  if (!open) return null;

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modelId) {
      showToast('Pilih model motor terlebih dahulu.', 'error');
      return;
    }
    const inferredBrand = selectedModel?.brandId ?? brandId;
    setActiveGarage({ brandId: inferredBrand, modelId, year });
    showToast(
      `Filter motor aktif: ${selectedModel?.name ?? ''}${year ? ` (${year})` : ''}`,
      'success'
    );
    onClose();
    onApplied?.();
  };

  const handleReset = () => {
    setBrandId('');
    setModelId('');
    setYear('');
    clearGarage();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4">
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white shadow-2xl border border-zinc-200 overflow-hidden animate-in fade-in">
        <div className="flex items-center justify-between px-5 py-4 bg-[#111318] text-white">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#EA580C] flex items-center justify-center">
              <Bike className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold leading-tight">Garasi Motor Saya</h2>
              <p className="text-xs text-zinc-400">
                Filter sparepart sesuai data kompatibilitas toko
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal motor"
            className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleApply} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-zinc-500 mb-1.5">
              1. Merek Motor
            </label>
            <div className="grid grid-cols-2 gap-2">
              {motorcycleBrands.map((b) => {
                const active = brandId === b.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      setBrandId(b.id);
                      setModelId('');
                      setYear('');
                    }}
                    className={`rounded-xl border px-3 py-2.5 text-sm font-semibold text-left transition-all cursor-pointer ${
                      active
                        ? 'border-[#EA580C] bg-orange-50 text-[#C2410C]'
                        : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300'
                    }`}
                  >
                    {b.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="garage-model-select"
              className="block text-xs font-semibold uppercase tracking-wide text-zinc-500 mb-1.5"
            >
              2. Model / Tipe Motor
            </label>
            <select
              id="garage-model-select"
              value={modelId}
              onChange={(e) => {
                const nextId = e.target.value;
                setModelId(nextId);
                setYear('');
                const found = motorcycleModels.find((m) => m.id === nextId);
                if (found) setBrandId(found.brandId);
              }}
              className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-3 text-sm font-medium text-[#111318] focus:outline-none focus:ring-2 focus:ring-[#EA580C]"
            >
              <option value="">-- Pilih model motor --</option>
              {modelsForBrand.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.segment}) — {m.yearStart}–{m.yearEnd}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="garage-year-select"
              className="block text-xs font-semibold uppercase tracking-wide text-zinc-500 mb-1.5"
            >
              3. Tahun Motor (Opsional)
            </label>
            <select
              id="garage-year-select"
              value={year}
              disabled={!selectedModel}
              onChange={(e) => setYear(e.target.value)}
              className="w-full rounded-xl border border-zinc-300 bg-white disabled:bg-zinc-100 px-3.5 py-3 text-sm font-medium text-[#111318] focus:outline-none focus:ring-2 focus:ring-[#EA580C]"
            >
              <option value="">Semua Tahun Terdaftar</option>
              {yearOptions.map((y) => (
                <option key={y} value={String(y)}>
                  Tahun {y}
                </option>
              ))}
            </select>
          </div>

          <div className="pt-2 flex items-center gap-2.5">
            {activeGarage.modelId && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-300 px-4 py-3 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" /> Reset
              </button>
            )}
            <button
              type="submit"
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white px-4 py-3 text-sm font-bold shadow-sm transition-colors cursor-pointer"
            >
              <Check className="w-4 h-4" /> Terapkan Motor Ini
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
