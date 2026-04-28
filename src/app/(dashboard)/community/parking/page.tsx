'use client';

import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { StatusBadge } from '@/components/shared/status-badge';
import { CreateDialog } from '@/components/shared/create-dialog';
import { Button } from '@/components/ui/button';
import { useCurrentProject } from '@/hooks/use-current-project';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';
import { Plus, Car } from 'lucide-react';

const vehicleExportColumns = [
  { header: 'Number Plate', accessor: 'number' },
  { header: 'Type', accessor: 'type' },
  { header: 'Make', accessor: (r: SlotVehicle) => r.make || '' },
  { header: 'Parking Slot', accessor: (r: SlotVehicle) => r.parkingSlot || '' },
  { header: 'Resident', accessor: (r: SlotVehicle) => r.resident.name },
  { header: 'Phone', accessor: (r: SlotVehicle) => r.resident.phone },
  { header: 'Tower', accessor: (r: SlotVehicle) => r.resident.unit.tower.name },
  { header: 'Unit', accessor: (r: SlotVehicle) => r.resident.unit.unitNumber },
] satisfies ExportColumn<SlotVehicle>[];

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

interface ResidentOption {
  id: string;
  name: string;
  unit?: { unitNumber: string; tower?: { name: string } | null } | null;
}

export default function ParkingPage() {
  const { currentProject } = useCurrentProject();

  const parkingUrl = currentProject?.id ? `/api/community/parking?projectId=${currentProject.id}` : null;
  const { data: parkingResponse, isLoading: loading, error: fetchError, mutate } = useSWRFetch<{ slots: ParkingSlotData[]; vehicles: SlotVehicle[] }>(parkingUrl);
  const slots = parkingResponse?.slots ?? [];
  const vehicles = parkingResponse?.vehicles ?? [];

  const residentsUrl = currentProject?.id ? `/api/community/residents?projectId=${currentProject.id}&limit=500` : null;
  const { data: residentsResponse } = useSWRFetch<{ data: ResidentOption[] }>(residentsUrl);
  const residentOptions = (residentsResponse?.data ?? []).map((r) => ({
    value: r.id,
    label: r.unit
      ? `${r.name} – ${r.unit.tower?.name ? r.unit.tower.name + ' ' : ''}${r.unit.unitNumber}`
      : r.name,
  }));

  const availableSlotOptions = slots
    .filter((s) => !s.isAllocated)
    .map((s) => ({ value: s.slotNumber, label: `${s.slotNumber} (${s.type})` }));

  const registerVehicleAction = currentProject?.id ? (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />Register Vehicle</Button>}
      title="Register Vehicle"
      description="Link a vehicle to a resident and optionally assign a parking slot"
      submitLabel="Register vehicle"
      successMessage="Vehicle registered successfully"
      endpoint="/api/community/parking"
      onSuccess={() => mutate()}
      fields={[
        { name: 'residentId', label: 'Resident', type: 'select', required: true, options: residentOptions, helperText: residentOptions.length === 0 ? 'No residents found for this project' : undefined },
        { name: 'type', label: 'Vehicle Type', type: 'select', required: true, defaultValue: 'FOUR_WHEELER', options: [
          { value: 'TWO_WHEELER', label: 'Two Wheeler' },
          { value: 'FOUR_WHEELER', label: 'Four Wheeler' },
          { value: 'EV', label: 'EV' },
        ]},
        { name: 'numberPlate', label: 'Number Plate', type: 'text', required: true, placeholder: 'TS 09 AB 1234' },
        { name: 'make', label: 'Make', type: 'text', placeholder: 'e.g. Maruti, Honda' },
        { name: 'model', label: 'Model', type: 'text', placeholder: 'e.g. Swift, City' },
        { name: 'slotNumber', label: 'Assign Slot', type: 'select', options: availableSlotOptions, helperText: availableSlotOptions.length === 0 ? 'No free slots available' : 'Optional' },
      ]}
      buildPayload={(form) => ({
        projectId: currentProject.id,
        residentId: form.residentId,
        type: form.type,
        numberPlate: form.numberPlate.toUpperCase(),
        make: form.make || null,
        model: form.model || null,
        slotNumber: form.slotNumber || null,
      })}
    />
  ) : null;

  if (loading) return <PageSkeleton />;

  const allocated = slots.filter((s) => s.isAllocated).length;
  const available = slots.filter((s) => !s.isAllocated).length;

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Vehicle & Parking"
        description="Manage parking slots and registered vehicles"
        action={
          <div className="flex items-center gap-2">
            <ExportButton data={vehicles} columns={vehicleExportColumns} filename="vehicles-parking" />
            {registerVehicleAction}
          </div>
        }
      />

      {fetchError && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300">
          {fetchError.message || 'Failed to load parking data'}
        </div>
      )}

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
            action={registerVehicleAction ?? undefined}
          />
        )
      )}
    </div>
  );
}
