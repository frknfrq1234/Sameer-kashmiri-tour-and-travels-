'use client';

import { useState, type FormEvent } from 'react';
import { Loader2 } from 'lucide-react';
import { vehicleSchema } from '@/lib/validation';
import { VEHICLE_CORE_CATEGORIES } from '@/lib/permissions';
import { formatINR } from '@/lib/site-utils';
import type { Vehicle } from '@/lib/queries';
import { apiJson, arrToLines, linesToArr } from '../api';
import { Field, Modal, Toggle, useToast } from '../ui';
import { MediaField } from '../media-picker';
import { CrudTabFrame, ItemRowCard } from './crud-base';

export function TransportTab({ canWrite, canDelete }: { canWrite: boolean; canDelete: boolean }) {
  const { notify } = useToast();
  const [items, setItems] = useState<Vehicle[]>([]);
  const [editing, setEditing] = useState<Vehicle | null | 'new'>(null);
  const [f, setF] = useState({
    name: '', category: 'Sedan', description: '', image: '/images/vehicles/sedan.webp', seats: 4, luggage: 2,
    pricePerDay: 2500, airportPickupPrice: 1800, features: '', enabled: true, sortOrder: 0
  });
  const [saving, setSaving] = useState(false);

  function openForm(v: Vehicle | null) {
    if (v) {
      setF({
        name: v.name, category: v.category, description: v.description, image: v.image, seats: v.seats, luggage: v.luggage,
        pricePerDay: v.pricePerDay, airportPickupPrice: v.airportPickupPrice, features: arrToLines(v.features), enabled: v.enabled, sortOrder: v.sortOrder
      });
    } else {
      setF({ name: '', category: 'Sedan', description: '', image: '/images/vehicles/sedan.webp', seats: 4, luggage: 2, pricePerDay: 2800, airportPickupPrice: 1800, features: 'Air Conditioning\nHeating available in winter\nExperienced local driver', enabled: true, sortOrder: items.length + 1 });
    }
    setEditing(v || 'new');
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    const payload = {
      ...f, seats: Number(f.seats), luggage: Number(f.luggage), pricePerDay: Number(f.pricePerDay), airportPickupPrice: Number(f.airportPickupPrice), sortOrder: Number(f.sortOrder),
      features: linesToArr(f.features)
    };
    const parsed = vehicleSchema.safeParse(payload);
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      notify(`${first.path.join(' · ') || 'Form'}: ${first.message}`, 'error');
      return;
    }
    setSaving(true);
    try {
      const editingObj = editing !== 'new' ? editing : null;
      const res = await apiJson<{ item: Vehicle }>(
        editingObj ? `/api/admin/vehicles/${editingObj.id}` : '/api/admin/vehicles',
        editingObj ? 'PUT' : 'POST',
        payload
      );
      setItems((prev) => editingObj ? prev.map((v) => (v.id === res.item.id ? res.item : v)) : [...prev, res.item]);
      notify('Vehicle saved and live on /transportation!', 'success');
      setEditing(null);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not save vehicle.', 'error');
    } finally {
      setSaving(false);
    }
  }

  const cats = Array.from(new Set(items.map((v) => v.category)));
  const catOptions = Array.from(new Set([...VEHICLE_CORE_CATEGORIES, 'MPV', 'Luxury SUV', 'Taxi']));

  return (
    <>
      <CrudTabFrame
        title="Transport Fleet"
        subtitle="Vehicles on /transportation — grouped by category chips (including MPV, Sedan, SUV, Innova, Tempo Traveller)."
        addLabel="Add Vehicle"
        api="vehicles"
        items={items}
        setItems={setItems}
        canWrite={canWrite}
        canDelete={canDelete}
        onEdit={(it) => openForm(it)}
        searchText={(v) => `${v.name} ${v.category} ${v.description}`}
        filterLabel="All Categories (incl. MPV)"
        filterOptions={cats}
        filterOf={(v) => v.category}
        renderItem={(v, h) => (
          <ItemRowCard
            image={v.image}
            title={v.name}
            subtitle={v.description}
            badge={v.category}
            meta={`${v.seats} Seats · ${v.luggage} Bags · Full Day ${formatINR(v.pricePerDay)} · Airport ${formatINR(v.airportPickupPrice)}`}
            enabled={v.enabled}
            canWrite={canWrite}
            onToggleEnabled={h.toggleEnabled}
            onEdit={h.edit}
            onDelete={canDelete ? h.requestDelete : undefined}
            viewLiveHref="/transportation"
          />
        )}
      />

      {editing !== null && (
        <Modal open onClose={() => setEditing(null)} title={editing === 'new' ? 'Add Vehicle' : `Edit ${(editing as Vehicle).name}`}>
          <form onSubmit={submit} className="space-y-4">
            <Field label="Vehicle Name *"><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required className="field-input" placeholder="Toyota Innova Crysta" /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Category (chip on Transport page)">
                <select value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })} className="field-input">
                  {catOptions.map((c) => <option key={c} value={c}>{c}</option>)}
                  {!catOptions.includes(f.category) && <option value={f.category}>{f.category}</option>}
                </select>
              </Field>
              <Field label="Sort Order"><input type="number" value={f.sortOrder} onChange={(e) => setF({ ...f, sortOrder: Number(e.target.value) })} className="field-input" /></Field>
            </div>
            <MediaField label="Vehicle Photo" value={f.image} onChange={(u) => setF({ ...f, image: u })} defaultCategory="vehicle" />
            <Field label="Description"><textarea value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} rows={3} className="field-input" /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Seats"><input type="number" min={1} max={60} value={f.seats} onChange={(e) => setF({ ...f, seats: Number(e.target.value) })} className="field-input" /></Field>
              <Field label="Luggage Bags"><input type="number" min={0} max={60} value={f.luggage} onChange={(e) => setF({ ...f, luggage: Number(e.target.value) })} className="field-input" /></Field>
              <Field label="Full-Day Sightseeing Price (₹)"><input type="number" min={0} value={f.pricePerDay} onChange={(e) => setF({ ...f, pricePerDay: Number(e.target.value) })} className="field-input" /></Field>
              <Field label="Airport Pickup/Drop Price (₹)"><input type="number" min={0} value={f.airportPickupPrice} onChange={(e) => setF({ ...f, airportPickupPrice: Number(e.target.value) })} className="field-input" /></Field>
            </div>
            <Field label="Features (one per line)"><textarea value={f.features} onChange={(e) => setF({ ...f, features: e.target.value })} rows={4} className="field-input" /></Field>
            <div className="flex items-center justify-between rounded-2xl bg-emerald-50/60 p-4">
              <label className="flex items-center gap-3 text-sm font-bold text-[#0E3B2E]"><Toggle checked={f.enabled} onChange={(v) => setF({ ...f, enabled: v })} label="Enabled" /> Enabled</label>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setEditing(null)} className="rounded-xl bg-slate-100 px-5 py-2.5 text-sm font-semibold">Cancel</button>
              <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-[#0E3B2E] px-6 py-2.5 text-sm font-bold text-white disabled:opacity-60">
                {saving && <Loader2 className="h-4 w-4 animate-spin" />} Save Vehicle
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
