'use client';

import { useEffect, useState, useCallback } from 'react';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { StatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCurrentProject } from '@/hooks/use-current-project';
import { Plus, Car, X } from 'lucide-react';

interface SlotVehicle {
  id: string;
  number: string;
  type: string;
  make: string | null;
  parkingSlot: string | null;
  resident: {
    id: string;
    name: string;
    phone: string;
    unit: { unitNumber: string; tower: { name: string } };
  };
}

interface ParkingSlotData {
  id: string;
  slotNumber: string;
  type: string;
  isAllocated: boolean;
  allocatedTo: string | null;
  vehicle: SlotVehicle | null;
}

interface VehicleFormState {
  residentId: string;
  type: 'TWO_WHEELER' | 'FOUR_WHEELER' | 'EV';
  numberPlate: string;
  make: string;
  model: string;
  slotNumber: string;
}

const INITIAL_FORM: VehicleFormState = {
  residentId: '',
  type: 'FOUR_WHEELER',
  numberPlate: '',
  make: '',
  model: '',
  slotNumber: '',
};

const VEHICLE_TYPE_LABELS: Record<string, string> = {
  TWO_WHEELER: '2W',
  FOUR_WHEELER: '4W',
  EV: 'EV',
};

export default function ParkingPage() {
  const { currentProject } = useCurrentProject();
  const [slots, setSlots] = useState<ParkingSlotData[]>([]);
  const [vehicles, setVehicles] = useState<SlotVehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<VehicleFormState>(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!currentProject?.id) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/community/parking?projectId=${currentProject.id}`);
      const json = await res.json();
      setSlots(json.slots ?? []);
      setVehicles(json.vehicles ?? []);
    } catch {
      setError('Failed to load parking data');
    } finally {
      setLoading(false);
    }
  }, [currentProject?.id]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentProject?.id) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/community/parking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, projectId: currentProject.id }),
      });
      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error || 'Failed to register vehicle');
      }
      setForm(INITIAL_FORM);
      setShowForm(false);
      await fetchData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to register vehicle');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <PageSkeleton />;

  const allocated = slots.filter((s) => s.isAllocated).length;
  const available = slots.filter((s) => !s.isAllocated).length;

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Vehicle & Parking"
        description="Manage parking slots and registered vehicles"
        action={
          <Button onClick={() => setShowForm(!showForm)}>
            {showForm ? <><X className="mr-2 h-4 w-4" />Cancel</> : <><Plus className="mr-2 h-4 w-4" />Register Vehicle</>}
          </Button>
        }
      />

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300">
          {error}
        </div>
      )}

      {/* Stats row */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border p-5">
          <p className="text-sm text-muted-foreground">Total Slots</p>
          <p className="text-2xl font-semibold mt-1">{slots.length}</p>
        </div>
        <div className="rounded-xl border p-5">
          <p className="text-sm text-muted-foreground">Allocated</p>
          <p className="text-2xl font-semibold mt-1 text-amber-600">{allocated}</p>
        </div>
        <div className="rounded-xl border p-5">
          <p className="text-sm text-muted-foreground">Available</p>
          <p className="text-2xl font-semibold mt-1 text-emerald-600">{available}</p>
        </div>
      </div>

      {/* Register vehicle form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="rounded-xl border p-5 space-y-4">
          <h3 className="text-lg font-medium">Register Vehicle</h3>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-sm font-medium mb-1">Resident ID *</label>
              <Input
                value={form.residentId}
                onChange={(e) => setForm({ ...form, residentId: e.target.value })}
                placeholder="Enter resident ID"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Vehicle Type *</label>
              <select
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value as VehicleFormState['type'] })}
              >
                <option value="TWO_WHEELER">Two Wheeler</option>
                <option value="FOUR_WHEELER">Four Wheeler</option>
                <option value="EV">EV</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Number Plate *</label>
              <Input
                value={form.numberPlate}
                onChange={(e) => setForm({ ...form, numberPlate: e.target.value.toUpperCase() })}
                placeholder="TS 09 AB 1234"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Make</label>
              <Input
                value={form.make}
                onChange={(e) => setForm({ ...form, make: e.target.value })}
                placeholder="e.g. Maruti, Honda"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Model</label>
              <Input
                value={form.model}
                onChange={(e) => setForm({ ...form, model: e.target.value })}
                placeholder="e.g. Swift, City"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Assign Slot</label>
              <select
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                value={form.slotNumber}
                onChange={(e) => setForm({ ...form, slotNumber: e.target.value })}
              >
                <option value="">-- No slot --</option>
                {slots.filter((s) => !s.isAllocated).map((s) => (
                  <option key={s.id} value={s.slotNumber}>
                    {s.slotNumber} ({s.type})
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Registering...' : 'Register Vehicle'}
            </Button>
          </div>
        </form>
      )}

      {/* Parking Slot Grid */}
      {slots.length > 0 && (
        <div>
          <h3 className="text-lg font-medium mb-3">Parking Slot Map</h3>
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2">
            {slots.map((slot) => (
              <div
                key={slot.id}
                className={`rounded-lg border p-2 text-center text-xs transition-colors ${
                  slot.isAllocated
                    ? 'border-amber-300 bg-amber-50 dark:border-amber-700 dark:bg-amber-950'
                    : 'border-emerald-300 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-950'
                }`}
                title={slot.vehicle ? `${slot.vehicle.number} – ${slot.vehicle.resident.name}` : 'Available'}
              >
                <p className="font-medium">{slot.slotNumber}</p>
                <p className="text-[10px] text-muted-foreground">{slot.type}</p>
                {slot.vehicle && (
                  <p className="text-[10px] font-medium mt-0.5 truncate">{slot.vehicle.number}</p>
                )}
              </div>
            ))}
          </div>
          <div className="flex gap-4 mt-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <span className="inline-block h-3 w-3 rounded bg-emerald-200 dark:bg-emerald-800" /> Available
            </span>
            <span className="flex items-center gap-1">
              <span className="inline-block h-3 w-3 rounded bg-amber-200 dark:bg-amber-800" /> Allocated
            </span>
          </div>
        </div>
      )}

      {/* Vehicle List */}
      {vehicles.length > 0 ? (
        <div>
          <h3 className="text-lg font-medium mb-3">Registered Vehicles</h3>
          <div className="rounded-lg border overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left p-3 font-medium">Number Plate</th>
                  <th className="text-left p-3 font-medium">Type</th>
                  <th className="text-left p-3 font-medium">Make</th>
                  <th className="text-left p-3 font-medium">Resident</th>
                  <th className="text-left p-3 font-medium">Unit</th>
                  <th className="text-left p-3 font-medium">Slot</th>
                </tr>
              </thead>
              <tbody>
                {vehicles.map((v) => (
                  <tr key={v.id} className="border-b last:border-b-0">
                    <td className="p-3 font-mono font-medium">{v.number}</td>
                    <td className="p-3">
                      <StatusBadge status={v.type} />
                    </td>
                    <td className="p-3">{v.make || '—'}</td>
                    <td className="p-3">{v.resident.name}</td>
                    <td className="p-3">{v.resident.unit.tower.name} - {v.resident.unit.unitNumber}</td>
                    <td className="p-3">
                      {v.parkingSlot ? (
                        <span className="font-medium">{v.parkingSlot}</span>
                      ) : (
                        <span className="text-muted-foreground">Unassigned</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        !slots.length && (
          <EmptyState
            icon={<Car className="h-8 w-8 text-muted-foreground" />}
            message="No vehicles or parking slots"
            description="Register vehicles and set up parking slots for your community."
          />
        )
      )}
    </div>
  );
}
