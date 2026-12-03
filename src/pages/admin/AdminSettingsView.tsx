import React, { useState } from 'react';
import { Save } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import type { StoreSettings } from '../../types/store';

export const AdminSettingsView: React.FC = () => {
  const { storeSettings, updateStoreSettings } = useStore();
  const [draft, setDraft] = useState<StoreSettings>(storeSettings);
  const [selectedPolicy, setSelectedPolicy] = useState<keyof StoreSettings['policies']>('pengiriman');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateStoreSettings(draft);
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl font-extrabold text-[#111318]">
            Promo &amp; Pengaturan Toko
          </h1>
          <p className="text-xs text-zinc-500">
            Atur identitas toko, lokasi gudang asal pengiriman, promo checkout, dan konten kebijakan
          </p>
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white px-4 py-2.5 text-xs font-bold cursor-pointer"
        >
          <Save className="w-4 h-4" /> Simpan Perubahan
        </button>
      </div>

      <div className="rounded-2xl bg-white border border-zinc-200 p-5 space-y-4">
        <h2 className="font-display text-base font-bold text-[#111318]">Identitas &amp; Kontak Toko</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Nama Toko</label>
            <input
              type="text"
              value={draft.storeName}
              onChange={(e) => setDraft({ ...draft, storeName: e.target.value })}
              className="w-full rounded-xl border border-zinc-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Slogan</label>
            <input
              type="text"
              value={draft.tagline}
              onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
              className="w-full rounded-xl border border-zinc-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">WhatsApp Admin</label>
            <input
              type="text"
              value={draft.whatsapp}
              onChange={(e) => setDraft({ ...draft, whatsapp: e.target.value })}
              className="w-full rounded-xl border border-zinc-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Email Toko</label>
            <input
              type="text"
              value={draft.email}
              onChange={(e) => setDraft({ ...draft, email: e.target.value })}
              className="w-full rounded-xl border border-zinc-300 px-3 py-2"
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-white border border-zinc-200 p-5 space-y-4">
        <h2 className="font-display text-base font-bold text-[#111318]">
          Alamat Asal / Pickup Pengiriman
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Kota Asal</label>
            <input
              type="text"
              value={draft.originCity}
              onChange={(e) => setDraft({ ...draft, originCity: e.target.value })}
              className="w-full rounded-xl border border-zinc-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Kecamatan Asal</label>
            <input
              type="text"
              value={draft.originDistrict}
              onChange={(e) => setDraft({ ...draft, originDistrict: e.target.value })}
              className="w-full rounded-xl border border-zinc-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Kode Pos Asal</label>
            <input
              type="text"
              value={draft.originPostalCode}
              onChange={(e) => setDraft({ ...draft, originPostalCode: e.target.value })}
              className="w-full rounded-xl border border-zinc-300 px-3 py-2"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-zinc-700 mb-1">Alamat Lengkap Gudang</label>
          <textarea
            rows={2}
            value={draft.originAddress}
            onChange={(e) => setDraft({ ...draft, originAddress: e.target.value })}
            className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="rounded-2xl bg-white border border-zinc-200 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-[#111318]">Promo Sederhana</h2>
          <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
            <input
              type="checkbox"
              checked={draft.promoCodeEnabled}
              onChange={(e) => setDraft({ ...draft, promoCodeEnabled: e.target.checked })}
              className="accent-[#EA580C]"
            />
            Aktifkan Kode Promo
          </label>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Kode Promo</label>
            <input
              type="text"
              value={draft.promoCode}
              onChange={(e) => setDraft({ ...draft, promoCode: e.target.value.toUpperCase() })}
              className="w-full rounded-xl border border-zinc-300 px-3 py-2 font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Diskon (%)</label>
            <input
              type="number"
              min={1}
              max={80}
              value={draft.promoDiscountPercent}
              onChange={(e) => setDraft({ ...draft, promoDiscountPercent: Number(e.target.value) })}
              className="w-full rounded-xl border border-zinc-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Min. Subtotal (Rp)</label>
            <input
              type="number"
              min={0}
              value={draft.promoMinSubtotal}
              onChange={(e) => setDraft({ ...draft, promoMinSubtotal: Number(e.target.value) })}
              className="w-full rounded-xl border border-zinc-300 px-3 py-2"
            />
          </div>
        </div>
      </div>

      {/* Policy Editor */}
      <div className="rounded-2xl bg-white border border-zinc-200 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-base font-bold text-[#111318]">
            Editor Halaman Kebijakan
          </h2>
          <select
            value={selectedPolicy}
            onChange={(e) =>
              setSelectedPolicy(e.target.value as keyof StoreSettings['policies'])
            }
            className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs font-bold"
          >
            <option value="cara-pemesanan">Cara Pemesanan</option>
            <option value="pengiriman">Kebijakan Pengiriman</option>
            <option value="retur">Kebijakan Retur</option>
            <option value="syarat-ketentuan">Syarat &amp; Ketentuan</option>
            <option value="privasi">Kebijakan Privasi</option>
          </select>
        </div>

        <div className="space-y-3">
          {draft.policies[selectedPolicy].sections.map((sec, idx) => (
            <div key={idx} className="rounded-xl bg-zinc-50 border border-zinc-200 p-3 space-y-2">
              <input
                type="text"
                value={sec.heading}
                onChange={(e) => {
                  const nextSections = draft.policies[selectedPolicy].sections.map((s, i) =>
                    i === idx ? { ...s, heading: e.target.value } : s
                  );
                  setDraft({
                    ...draft,
                    policies: {
                      ...draft.policies,
                      [selectedPolicy]: {
                        ...draft.policies[selectedPolicy],
                        sections: nextSections,
                      },
                    },
                  });
                }}
                className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-bold"
              />
              <textarea
                rows={2}
                value={sec.body}
                onChange={(e) => {
                  const nextSections = draft.policies[selectedPolicy].sections.map((s, i) =>
                    i === idx ? { ...s, body: e.target.value } : s
                  );
                  setDraft({
                    ...draft,
                    policies: {
                      ...draft.policies,
                      [selectedPolicy]: {
                        ...draft.policies[selectedPolicy],
                        sections: nextSections,
                      },
                    },
                  });
                }}
                className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs"
              />
            </div>
          ))}
        </div>
      </div>
    </form>
  );
};
