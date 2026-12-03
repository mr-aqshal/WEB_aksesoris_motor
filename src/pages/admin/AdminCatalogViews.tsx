import React, { useState } from 'react';
import { Bike, Edit3, Plus, Search, Trash2, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import type { Category, MotorcycleModel, Product, ProductFitment, ProductType } from '../../types/store';
import { formatRupiah, getAvailableStock, slugify } from '../../utils/format';

export const AdminProductsView: React.FC = () => {
  const { products, categories, brands, saveProduct, deleteProduct, showToast } = useStore();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Product | null>(null);
  const [isNew, setIsNew] = useState(false);

  const filtered = products.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return `${p.name} ${p.sku} ${p.partNumber ?? ''}`.toLowerCase().includes(q);
  });

  const openCreateModal = () => {
    const now = new Date().toISOString();
    const firstCat = categories[0];
    setIsNew(true);
    setEditing({
      id: `prod-${Date.now()}`,
      name: '',
      slug: '',
      sku: '',
      categoryId: firstCat?.id ?? 'cat-1',
      brandId: brands[0]?.id ?? 'brd-1',
      partNumber: '',
      description: '',
      specifications: { Kondisi: 'Baru' },
      condition: 'Baru',
      productType: 'aftermarket',
      purchasePrice: 50000,
      sellingPrice: 85000,
      stock: 10,
      reservedStock: 0,
      weightGram: 350,
      warrantyInformation: 'Garansi toko sesuai syarat standar.',
      isActive: true,
      isFeatured: false,
      soldCount: 0,
      variants: [],
      isUniversal: false,
      fitments: [],
      images: [
        {
          id: `img-${Date.now()}`,
          label: 'Foto Utama',
          angle: 'utama',
          visualKey: firstCat?.iconKey ?? 'tools',
          accentColor: '#EA580C',
        },
      ],
      createdAt: now,
      updatedAt: now,
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.name.trim() || !editing.sku.trim() || editing.weightGram <= 0 || editing.sellingPrice <= 0) {
      showToast('Nama, SKU, harga jual, dan berat (gram) wajib valid.', 'error');
      return;
    }
    const cat = categories.find((c) => c.id === editing.categoryId);
    const updated: Product = {
      ...editing,
      slug: editing.slug.trim() || slugify(editing.name),
      updatedAt: new Date().toISOString(),
      images:
        editing.images.length > 0
          ? editing.images.map((im, idx) =>
              idx === 0 ? { ...im, visualKey: cat?.iconKey ?? im.visualKey } : im
            )
          : [
              {
                id: `img-${Date.now()}`,
                label: 'Utama',
                angle: 'utama',
                visualKey: cat?.iconKey ?? 'tools',
                accentColor: '#EA580C',
              },
            ],
    };
    saveProduct(updated);
    setEditing(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl font-extrabold text-[#111318]">Kelola Produk</h1>
          <p className="text-xs text-zinc-500">
            SKU, harga beli/jual, berat gram, stok, dan status publikasi
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white px-4 py-2.5 text-xs font-bold cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Tambah Produk
        </button>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama produk, SKU, atau nomor part..."
          className="w-full rounded-xl bg-white border border-zinc-300 pl-9 pr-3 py-2.5 text-sm"
        />
      </div>

      <div className="rounded-2xl bg-white border border-zinc-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-600">
              <tr>
                <th className="px-4 py-3 font-semibold">Produk / SKU</th>
                <th className="px-4 py-3 font-semibold">Kategori</th>
                <th className="px-4 py-3 font-semibold">Harga Jual</th>
                <th className="px-4 py-3 font-semibold">Stok</th>
                <th className="px-4 py-3 font-semibold">Berat</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filtered.map((p) => {
                const cat = categories.find((c) => c.id === p.categoryId);
                const avail = p.variants.length
                  ? p.variants.reduce((s, v) => s + v.stock, 0)
                  : getAvailableStock(p);
                return (
                  <tr key={p.id} className="hover:bg-zinc-50/70">
                    <td className="px-4 py-3">
                      <p className="font-bold text-[#111318] line-clamp-1">{p.name}</p>
                      <p className="font-mono text-[11px] text-zinc-500">{p.sku}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-zinc-600">{cat?.name ?? '-'}</td>
                    <td className="px-4 py-3 tabular-nums">
                      <span className="font-bold text-[#111318]">
                        {formatRupiah(p.salePrice ?? p.sellingPrice)}
                      </span>
                      {p.salePrice && (
                        <span className="block text-[11px] text-zinc-400 line-through">
                          {formatRupiah(p.sellingPrice)}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 tabular-nums font-semibold">{avail}</td>
                    <td className="px-4 py-3 tabular-nums text-xs">{p.weightGram} gr</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          p.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-zinc-200 text-zinc-700'
                        }`}
                      >
                        {p.isActive ? 'Aktif' : 'Arsip'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => {
                          setIsNew(false);
                          setEditing(p);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-zinc-300 px-2.5 py-1.5 text-xs font-semibold hover:bg-zinc-100 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteProduct(p.id)}
                        aria-label={`Hapus ${p.name}`}
                        className="inline-flex items-center rounded-lg border border-rose-200 text-rose-600 px-2 py-1.5 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Product Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <form
            onSubmit={handleSave}
            className="w-full sm:max-w-2xl max-h-[90vh] rounded-t-3xl sm:rounded-2xl bg-white flex flex-col overflow-hidden"
          >
            <div className="px-5 py-4 bg-[#111318] text-white flex items-center justify-between">
              <h2 className="font-display font-bold text-base">
                {isNew ? 'Tambah Produk Baru' : `Edit: ${editing.name}`}
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="p-1 text-zinc-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-3.5 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Nama Produk *</label>
                  <input
                    type="text"
                    value={editing.name}
                    onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                    className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">SKU Unik *</label>
                  <input
                    type="text"
                    value={editing.sku}
                    onChange={(e) => setEditing({ ...editing, sku: e.target.value.toUpperCase() })}
                    className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Kategori</label>
                  <select
                    value={editing.categoryId}
                    onChange={(e) => setEditing({ ...editing, categoryId: e.target.value })}
                    className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Merek</label>
                  <select
                    value={editing.brandId}
                    onChange={(e) => setEditing({ ...editing, brandId: e.target.value })}
                    className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm bg-white"
                  >
                    {brands.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Tipe Produk</label>
                  <select
                    value={editing.productType}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        productType: e.target.value as ProductType,
                        isUniversal: e.target.value === 'universal',
                      })
                    }
                    className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm bg-white"
                  >
                    <option value="original">Original</option>
                    <option value="aftermarket">Aftermarket</option>
                    <option value="universal">Universal</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Harga Beli</label>
                  <input
                    type="number"
                    min={0}
                    value={editing.purchasePrice}
                    onChange={(e) => setEditing({ ...editing, purchasePrice: Number(e.target.value) })}
                    className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Harga Jual *</label>
                  <input
                    type="number"
                    min={0}
                    value={editing.sellingPrice}
                    onChange={(e) => setEditing({ ...editing, sellingPrice: Number(e.target.value) })}
                    className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Harga Promo</label>
                  <input
                    type="number"
                    min={0}
                    value={editing.salePrice ?? ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        salePrice: e.target.value ? Number(e.target.value) : undefined,
                      })
                    }
                    placeholder="Opsional"
                    className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Berat (gram) *</label>
                  <input
                    type="number"
                    min={1}
                    value={editing.weightGram}
                    onChange={(e) => setEditing({ ...editing, weightGram: Number(e.target.value) })}
                    className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Stok Total</label>
                  <input
                    type="number"
                    min={0}
                    value={editing.stock}
                    onChange={(e) => setEditing({ ...editing, stock: Number(e.target.value) })}
                    className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Nomor Part</label>
                  <input
                    type="text"
                    value={editing.partNumber ?? ''}
                    onChange={(e) => setEditing({ ...editing, partNumber: e.target.value })}
                    className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm font-mono"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editing.isActive}
                      onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })}
                      className="accent-[#EA580C]"
                    />
                    Publikasikan di Etalase
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">Deskripsi</label>
                <textarea
                  rows={3}
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">URL Foto Custom (Opsional)</label>
                <input
                  type="url"
                  value={editing.images[0]?.customUrl ?? ''}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      images: editing.images.map((im, idx) =>
                        idx === 0 ? { ...im, customUrl: e.target.value || undefined } : im
                      ),
                    })
                  }
                  placeholder="https://... (kosongkan untuk memakai ilustrasi teknis bawaan)"
                  className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="p-4 border-t border-zinc-200 flex justify-end gap-2 bg-zinc-50">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-xl border border-zinc-300 px-4 py-2 text-xs font-bold"
              >
                Batal
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#EA580C] text-white px-5 py-2 text-xs font-bold cursor-pointer"
              >
                Simpan Produk
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export const AdminCategoriesView: React.FC = () => {
  const { categories, saveCategory, toggleCategoryActive, showToast } = useStore();
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [sortOrder, setSortOrder] = useState(categories.length + 1);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Nama kategori wajib diisi.', 'error');
      return;
    }
    const newCat: Category = {
      id: `cat-${Date.now()}`,
      name: name.trim(),
      slug: slugify(name),
      description: desc.trim() || 'Kategori produk baru.',
      iconKey: 'tools',
      sortOrder,
      isActive: true,
    };
    saveCategory(newCat);
    setName('');
    setDesc('');
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-xl font-extrabold text-[#111318]">Kategori Produk</h1>
        <p className="text-xs text-zinc-500">
          Tambah, urutkan, dan aktif/nonaktifkan kategori tanpa mengunci kode
        </p>
      </div>

      <form
        onSubmit={handleAdd}
        className="rounded-2xl bg-white border border-zinc-200 p-4 grid grid-cols-1 sm:grid-cols-12 gap-3"
      >
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nama kategori baru"
          className="sm:col-span-4 rounded-xl border border-zinc-300 px-3 py-2 text-sm"
        />
        <input
          type="text"
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          placeholder="Deskripsi singkat"
          className="sm:col-span-5 rounded-xl border border-zinc-300 px-3 py-2 text-sm"
        />
        <input
          type="number"
          min={1}
          value={sortOrder}
          onChange={(e) => setSortOrder(Number(e.target.value))}
          className="sm:col-span-1 rounded-xl border border-zinc-300 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="sm:col-span-2 rounded-xl bg-[#EA580C] text-white py-2 px-3 text-xs font-bold cursor-pointer"
        >
          + Tambah
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {categories.map((c) => (
          <div
            key={c.id}
            className="rounded-2xl bg-white border border-zinc-200 p-4 flex items-center justify-between gap-3"
          >
            <div>
              <p className="text-sm font-bold text-[#111318]">
                #{c.sortOrder} · {c.name}
              </p>
              <p className="text-xs text-zinc-500 mt-0.5">{c.description}</p>
            </div>
            <button
              type="button"
              onClick={() => toggleCategoryActive(c.id)}
              className={`rounded-full px-3 py-1 text-xs font-bold cursor-pointer shrink-0 ${
                c.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-zinc-200 text-zinc-600'
              }`}
            >
              {c.isActive ? 'Aktif' : 'Nonaktif'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export const AdminBrandsView: React.FC = () => {
  const { brands, saveBrand, showToast } = useStore();
  const [name, setName] = useState('');
  const [country, setCountry] = useState('Indonesia');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Nama merek wajib diisi.', 'error');
      return;
    }
    saveBrand({
      id: `brd-${Date.now()}`,
      name: name.trim(),
      slug: slugify(name),
      country: country.trim() || '-',
      isActive: true,
    });
    setName('');
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-xl font-extrabold text-[#111318]">Merek Produk</h1>
        <p className="text-xs text-zinc-500">Daftar merek suku cadang dan aksesori di etalase</p>
      </div>

      <form
        onSubmit={handleAdd}
        className="rounded-2xl bg-white border border-zinc-200 p-4 flex flex-col sm:flex-row gap-3"
      >
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nama merek baru (mis. TDR Racing)"
          className="flex-1 rounded-xl border border-zinc-300 px-3 py-2 text-sm"
        />
        <input
          type="text"
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          placeholder="Negara asal"
          className="sm:w-44 rounded-xl border border-zinc-300 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="rounded-xl bg-[#EA580C] text-white px-5 py-2 text-xs font-bold cursor-pointer"
        >
          + Tambah Merek
        </button>
      </form>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {brands.map((b) => (
          <div key={b.id} className="rounded-2xl bg-white border border-zinc-200 p-4">
            <p className="font-bold text-sm text-[#111318]">{b.name}</p>
            <p className="text-xs text-zinc-500 mt-0.5">Asal: {b.country}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export const AdminMotorcyclesView: React.FC = () => {
  const {
    motorcycleBrands,
    motorcycleModels,
    products,
    saveMotorcycleModel,
    updateProductFitments,
    showToast,
  } = useStore();

  const [newBrandId, setNewBrandId] = useState(motorcycleBrands[0]?.id ?? 'mbrand-1');
  const [newModelName, setNewModelName] = useState('');
  const [newSegment, setNewSegment] = useState<MotorcycleModel['segment']>('Matic');
  const [newYearStart, setNewYearStart] = useState(2020);
  const [newYearEnd, setNewYearEnd] = useState(2026);

  // Fitment editor
  const [selectedProdId, setSelectedProdId] = useState(products[4]?.id ?? products[0]?.id ?? '');
  const selectedProd = products.find((p) => p.id === selectedProdId);
  const [fitModelId, setFitModelId] = useState(motorcycleModels[0]?.id ?? '');
  const [fitYearStart, setFitYearStart] = useState(2018);
  const [fitYearEnd, setFitYearEnd] = useState(2025);
  const [fitNotes, setFitNotes] = useState('');

  const handleAddModel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newModelName.trim()) {
      showToast('Masukkan nama model motor.', 'error');
      return;
    }
    saveMotorcycleModel({
      id: `mmod-${Date.now()}`,
      brandId: newBrandId,
      name: newModelName.trim(),
      segment: newSegment,
      yearStart: newYearStart,
      yearEnd: newYearEnd,
    });
    setNewModelName('');
  };

  const handleAddFitment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProd || !fitModelId) return;
    const nextFitments: ProductFitment[] = [
      ...selectedProd.fitments,
      {
        motorcycleModelId: fitModelId,
        yearStart: fitYearStart,
        yearEnd: fitYearEnd,
        notes: fitNotes.trim() || undefined,
      },
    ];
    updateProductFitments(selectedProd.id, false, nextFitments);
    setFitNotes('');
  };

  const handleRemoveFitment = (idx: number) => {
    if (!selectedProd) return;
    updateProductFitments(
      selectedProd.id,
      selectedProd.isUniversal,
      selectedProd.fitments.filter((_, i) => i !== idx)
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-xl font-extrabold text-[#111318]">
          Data Motor &amp; Kompatibilitas
        </h1>
        <p className="text-xs text-zinc-500">
          Kelola daftar model motor dan relasi fitment terstruktur per produk
        </p>
      </div>

      {/* Add Motorcycle Model */}
      <form
        onSubmit={handleAddModel}
        className="rounded-2xl bg-white border border-zinc-200 p-4 space-y-3"
      >
        <h2 className="font-display text-sm font-bold text-[#111318] flex items-center gap-2">
          <Bike className="w-4 h-4 text-[#EA580C]" /> Tambah Model Motor Baru
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-6 gap-2.5">
          <select
            value={newBrandId}
            onChange={(e) => setNewBrandId(e.target.value)}
            className="rounded-xl border border-zinc-300 px-3 py-2 text-sm bg-white"
          >
            {motorcycleBrands.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={newModelName}
            onChange={(e) => setNewModelName(e.target.value)}
            placeholder="Model (mis. Stylo 160)"
            className="sm:col-span-2 rounded-xl border border-zinc-300 px-3 py-2 text-sm"
          />
          <select
            value={newSegment}
            onChange={(e) => setNewSegment(e.target.value as MotorcycleModel['segment'])}
            className="rounded-xl border border-zinc-300 px-3 py-2 text-sm bg-white"
          >
            <option value="Matic">Matic</option>
            <option value="Sport">Sport</option>
            <option value="Bebek">Bebek</option>
            <option value="Trail">Trail</option>
            <option value="Retro">Retro</option>
          </select>
          <div className="flex gap-1.5">
            <input
              type="number"
              value={newYearStart}
              onChange={(e) => setNewYearStart(Number(e.target.value))}
              className="w-1/2 rounded-xl border border-zinc-300 px-2 py-2 text-xs"
            />
            <input
              type="number"
              value={newYearEnd}
              onChange={(e) => setNewYearEnd(Number(e.target.value))}
              className="w-1/2 rounded-xl border border-zinc-300 px-2 py-2 text-xs"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-[#111318] text-white py-2 px-3 text-xs font-bold cursor-pointer"
          >
            + Simpan Motor
          </button>
        </div>
      </form>

      {/* Product Fitment Editor */}
      <div className="rounded-2xl bg-white border border-zinc-200 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-[#111318]">
              Atur Kompatibilitas Produk
            </h2>
            <p className="text-xs text-zinc-500">
              Pilih produk untuk menetapkan motor yang kompatibel atau tandai Universal
            </p>
          </div>
          <select
            value={selectedProdId}
            onChange={(e) => setSelectedProdId(e.target.value)}
            className="rounded-xl border border-zinc-300 px-3 py-2 text-sm bg-white max-w-md"
          >
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.sku} — {p.name}
              </option>
            ))}
          </select>
        </div>

        {selectedProd && (
          <div className="space-y-4">
            <label className="inline-flex items-center gap-2 text-xs font-bold text-[#111318] cursor-pointer">
              <input
                type="checkbox"
                checked={selectedProd.isUniversal}
                onChange={(e) =>
                  updateProductFitments(selectedProd.id, e.target.checked, selectedProd.fitments)
                }
                className="accent-[#EA580C]"
              />
              Tandai produk ini sebagai Universal (Cocok umum)
            </label>

            {!selectedProd.isUniversal && (
              <>
                <form onSubmit={handleAddFitment} className="grid grid-cols-1 sm:grid-cols-6 gap-2.5">
                  <select
                    value={fitModelId}
                    onChange={(e) => setFitModelId(e.target.value)}
                    className="sm:col-span-2 rounded-xl border border-zinc-300 px-3 py-2 text-xs bg-white"
                  >
                    {motorcycleModels.map((m) => {
                      const mb = motorcycleBrands.find((b) => b.id === m.brandId);
                      return (
                        <option key={m.id} value={m.id}>
                          {mb?.name} {m.name}
                        </option>
                      );
                    })}
                  </select>
                  <input
                    type="number"
                    value={fitYearStart}
                    onChange={(e) => setFitYearStart(Number(e.target.value))}
                    className="rounded-xl border border-zinc-300 px-3 py-2 text-xs"
                    placeholder="Tahun mulai"
                  />
                  <input
                    type="number"
                    value={fitYearEnd}
                    onChange={(e) => setFitYearEnd(Number(e.target.value))}
                    className="rounded-xl border border-zinc-300 px-3 py-2 text-xs"
                    placeholder="Tahun akhir"
                  />
                  <input
                    type="text"
                    value={fitNotes}
                    onChange={(e) => setFitNotes(e.target.value)}
                    placeholder="Catatan (opsional)"
                    className="rounded-xl border border-zinc-300 px-3 py-2 text-xs"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-[#EA580C] text-white py-2 px-3 text-xs font-bold cursor-pointer"
                  >
                    + Tambah Fitment
                  </button>
                </form>

                {selectedProd.fitments.length === 0 ? (
                  <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-3">
                    Belum ada kompatibilitas terdaftar. Di halaman publik sistem akan menampilkan keterangan belum terverifikasi.
                  </p>
                ) : (
                  <div className="divide-y divide-zinc-100 border border-zinc-200 rounded-xl">
                    {selectedProd.fitments.map((f, idx) => {
                      const mod = motorcycleModels.find((m) => m.id === f.motorcycleModelId);
                      const mb = motorcycleBrands.find((b) => b.id === mod?.brandId);
                      return (
                        <div key={idx} className="px-4 py-2.5 flex items-center justify-between text-xs">
                          <div>
                            <span className="font-bold text-[#111318]">
                              {mb?.name} {mod?.name}
                            </span>{' '}
                            <span className="text-zinc-500">
                              ({f.yearStart}–{f.yearEnd})
                            </span>
                            {f.notes && <span className="text-zinc-500"> · {f.notes}</span>}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveFitment(idx)}
                            className="text-rose-600 hover:underline font-semibold cursor-pointer"
                          >
                            Hapus
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
