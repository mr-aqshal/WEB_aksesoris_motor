import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Clock, Mail, MapPin, Phone, Send, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const AboutPage: React.FC = () => {
  const { storeSettings } = useStore();

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-6 py-6 sm:py-9 space-y-6">
      <div className="rounded-2xl bg-white border border-zinc-200 p-6 sm:p-8 space-y-4">
        <span className="inline-block rounded-full bg-orange-100 text-[#C2410C] px-3 py-1 text-xs font-bold uppercase">
          Tentang Toko
        </span>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111318]">
          {storeSettings.storeName}
        </h1>
        <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">
          {storeSettings.storeName} adalah toko online single-vendor untuk sparepart dan aksesori sepeda motor di Indonesia. Seluruh katalog, stok, dan data kecocokan motor dikelola langsung oleh pemilik toko—bukan marketplace multi-seller.
        </p>

        <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-900">
          <strong>Placeholder Identitas Usaha (PRD Section 5.1.J &amp; 21):</strong> Lengkapi profil bengkel/toko fisik, nama pemilik usaha, NPWP/legalitas bila ada, serta foto toko asli melalui{' '}
          <Link to="/admin/settings" className="underline font-bold">
            Admin &gt; Pengaturan Toko
          </Link>
          .
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-sm">
          <div className="rounded-xl bg-zinc-50 border border-zinc-200 p-4 space-y-1">
            <p className="font-bold text-[#111318] flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#EA580C]" /> Lokasi Asal Pengiriman
            </p>
            <p className="text-xs text-zinc-600">
              {storeSettings.originAddress} ({storeSettings.originDistrict}, {storeSettings.originCity}{' '}
              {storeSettings.originPostalCode})
            </p>
          </div>
          <div className="rounded-xl bg-zinc-50 border border-zinc-200 p-4 space-y-1">
            <p className="font-bold text-[#111318] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#EA580C]" /> Jam Operasional
            </p>
            <p className="text-xs text-zinc-600">{storeSettings.operatingHours}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const { storeSettings, submitSupportTicket, showToast } = useStore();
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [orderCode, setOrderCode] = useState('');
  const [topic, setTopic] = useState('Cek Kecocokan Sparepart');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !contact.trim() || !message.trim()) {
      showToast('Lengkapi nama, nomor kontak/email, dan pesan Anda.', 'error');
      return;
    }
    submitSupportTicket({
      name: name.trim(),
      contact: contact.trim(),
      orderCode: orderCode.trim() || undefined,
      topic,
      message: message.trim(),
    });
    setName('');
    setContact('');
    setOrderCode('');
    setMessage('');
  };

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 py-6 sm:py-9 grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-5 space-y-4">
        <div className="rounded-2xl bg-white border border-zinc-200 p-5 sm:p-6 space-y-4">
          <h1 className="font-display text-2xl font-extrabold text-[#111318]">
            Kontak &amp; Bantuan
          </h1>
          <p className="text-xs sm:text-sm text-zinc-600">
            Hubungi tim toko apabila membutuhkan konfirmasi nomor part, kendala pembayaran, atau klaim retur.
          </p>

          <div className="space-y-3 text-sm pt-2">
            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-[#EA580C] mt-1 shrink-0" />
              <div>
                <span className="text-xs text-zinc-500 block">WhatsApp / Telepon</span>
                <span className="font-semibold">{storeSettings.whatsapp}</span>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-[#EA580C] mt-1 shrink-0" />
              <div>
                <span className="text-xs text-zinc-500 block">Email Layanan</span>
                <span className="font-semibold">{storeSettings.email}</span>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-[#EA580C] mt-1 shrink-0" />
              <div>
                <span className="text-xs text-zinc-500 block">Jam Layanan</span>
                <span className="text-xs text-zinc-700">{storeSettings.operatingHours}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="lg:col-span-7 rounded-2xl bg-white border border-zinc-200 p-5 sm:p-6 space-y-4"
      >
        <h2 className="font-display text-lg font-bold text-[#111318]">Kirim Pesan Bantuan</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Nama *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-zinc-300 px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              No. HP / Email *
            </label>
            <input
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              className="w-full rounded-xl border border-zinc-300 px-3 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Topik</label>
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full rounded-xl border border-zinc-300 px-3 py-2.5 text-sm bg-white"
            >
              <option>Cek Kecocokan Sparepart</option>
              <option>Status Pesanan &amp; Pengiriman</option>
              <option>Retur / Garansi</option>
              <option>Masukan Lainnya</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Kode Pesanan (Opsional)
            </label>
            <input
              type="text"
              value={orderCode}
              onChange={(e) => setOrderCode(e.target.value)}
              placeholder="MP-..."
              className="w-full rounded-xl border border-zinc-300 px-3 py-2.5 text-sm font-mono"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-700 mb-1">Pesan *</label>
          <textarea
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Jelaskan tipe motor atau kendala pesanan Anda..."
            className="w-full rounded-xl border border-zinc-300 px-3 py-2.5 text-sm"
          />
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white px-5 py-3 text-sm font-bold cursor-pointer"
        >
          <Send className="w-4 h-4" /> Kirim Pesan
        </button>
      </form>
    </div>
  );
};

export const PolicyPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { storeSettings } = useStore();

  const key = (slug as keyof typeof storeSettings.policies) ?? 'cara-pemesanan';
  const policy = storeSettings.policies[key] ?? storeSettings.policies['cara-pemesanan'];

  const policyLinks: Array<{ key: keyof typeof storeSettings.policies; label: string }> = [
    { key: 'cara-pemesanan', label: 'Cara Pemesanan' },
    { key: 'pengiriman', label: 'Kebijakan Pengiriman' },
    { key: 'retur', label: 'Kebijakan Retur' },
    { key: 'syarat-ketentuan', label: 'Syarat & Ketentuan' },
    { key: 'privasi', label: 'Kebijakan Privasi' },
  ];

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 py-6 sm:py-9 grid grid-cols-1 md:grid-cols-12 gap-6">
      <aside className="md:col-span-4 space-y-2">
        <div className="rounded-2xl bg-white border border-zinc-200 p-3 space-y-1">
          {policyLinks.map((item) => (
            <Link
              key={item.key}
              to={`/policies/${item.key}`}
              className={`block rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold ${
                key === item.key
                  ? 'bg-[#111318] text-white'
                  : 'text-zinc-700 hover:bg-zinc-100'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </aside>

      <article className="md:col-span-8 rounded-2xl bg-white border border-zinc-200 p-6 sm:p-8 space-y-5">
        <div className="border-b border-zinc-100 pb-4">
          <p className="text-xs font-semibold text-[#EA580C] uppercase tracking-wider">
            Dokumen Kebijakan Toko
          </p>
          <h1 className="font-display text-2xl font-extrabold text-[#111318] mt-1">
            {policy.title}
          </h1>
          <p className="text-xs text-zinc-400 mt-1">Pembaruan: {policy.updatedAt}</p>
        </div>

        <div className="rounded-xl bg-zinc-50 border border-zinc-200 p-3.5 text-xs text-zinc-600 flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" />
          <span>
            Konten awal ini adalah placeholder terstruktur dan dapat diedit langsung oleh pemilik toko melalui Dashboard Admin &gt; Pengaturan Toko.
          </span>
        </div>

        <div className="space-y-4">
          {policy.sections.map((sec, idx) => (
            <section key={idx} className="space-y-1.5">
              <h2 className="font-display text-base font-bold text-[#111318]">{sec.heading}</h2>
              <p className="text-sm text-zinc-700 leading-relaxed">{sec.body}</p>
            </section>
          ))}
        </div>
      </article>
    </div>
  );
};
