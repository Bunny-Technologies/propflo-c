'use client';

import { useEffect, useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useProjectStore } from '@/stores/project-store';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Plus,
  X,
  AlertTriangle,
  RefreshCw,
  Upload,
} from 'lucide-react';
import { formatIST } from '@/utils/format-date';

const CompareView = dynamic(() => import('./compare-view').then((m) => m), {
  loading: () => <PageSkeleton />,
});

interface ConstructionPhotoRow {
  id: string;
  towerName: string | null;
  floor: number | null;
  direction: string | null;
  photoUrl: string;
  description: string | null;
  takenAt: string;
}

export default function PhotoTimelinePage() {
  const projectId = useProjectStore((s) => s.currentProjectId);
  const [photos, setPhotos] = useState<ConstructionPhotoRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [compareMode, setCompareMode] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    towerName: '',
    floor: '',
    direction: '',
    photoUrl: '',
    description: '',
  });

  const fetchPhotos = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        projectId,
        month: String(month),
        year: String(year),
      });
      const res = await fetch(`/api/construction/photos?${params}`);
      if (!res.ok) throw new Error('Failed to fetch photos');
      const json = await res.json();
      setPhotos(json.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [projectId, month, year]);

  useEffect(() => {
    fetchPhotos();
  }, [fetchPhotos]);

  const goToPrevMonth = () => {
    if (month === 1) {
      setMonth(12);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const goToNextMonth = () => {
    if (month === 12) {
      setMonth(1);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  const handleUpload = async () => {
    if (!projectId || !form.photoUrl) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/construction/photos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId,
          towerName: form.towerName || null,
          floor: form.floor ? parseInt(form.floor) : null,
          direction: form.direction || null,
          photoUrl: form.photoUrl,
          description: form.description || null,
        }),
      });
      if (!res.ok) throw new Error('Failed to upload');
      setForm({ towerName: '', floor: '', direction: '', photoUrl: '', description: '' });
      setShowUpload(false);
      fetchPhotos();
    } catch {
      setError('Failed to upload photo');
    } finally {
      setSubmitting(false);
    }
  };

  const monthName = new Date(year, month - 1).toLocaleString('en-IN', {
    month: 'long',
    year: 'numeric',
  });

  const groupedByTower = photos.reduce<Record<string, ConstructionPhotoRow[]>>((acc, photo) => {
    const key = photo.towerName || 'General';
    if (!acc[key]) acc[key] = [];
    acc[key].push(photo);
    return acc;
  }, {});

  if (!projectId) {
    return (
      <div className="p-6">
        <EmptyState
          icon={<Camera className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project from the top bar to view construction photos."
        />
      </div>
    );
  }

  if (loading) return <PageSkeleton />;

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Construction Photo Timeline" />
        <EmptyState
          icon={<AlertTriangle className="h-8 w-8 text-red-500" />}
          message="Failed to load photos"
          description={error}
          action={
            <Button variant="outline" onClick={fetchPhotos}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Retry
            </Button>
          }
        />
      </div>
    );
  }

  if (compareMode) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader
          title="Compare Photos"
          action={
            <Button variant="outline" onClick={() => setCompareMode(false)}>
              <X className="mr-2 h-4 w-4" />
              Exit Compare
            </Button>
          }
        />
        <CompareView projectId={projectId} currentMonth={month} currentYear={year} />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Construction Photo Timeline"
        description="Monthly photo grid organized by tower and date"
        action={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setCompareMode(true)}>
              <Columns2 className="mr-2 h-4 w-4" />
              Compare
            </Button>
            <Button onClick={() => setShowUpload(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Upload Photo
            </Button>
          </div>
        }
      />

      {/* Month navigation */}
      <div className="flex items-center justify-center gap-4">
        <Button variant="outline" size="sm" onClick={goToPrevMonth}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span className="text-lg font-medium min-w-[180px] text-center">{monthName}</span>
        <Button variant="outline" size="sm" onClick={goToNextMonth}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {/* Upload form */}
      {showUpload && (
        <div className="rounded-lg border p-4 space-y-4 bg-muted/30">
          <div className="flex items-center justify-between">
            <h3 className="font-medium flex items-center gap-2">
              <Upload className="h-4 w-4" />
              Upload Construction Photo
            </h3>
            <Button variant="ghost" size="sm" onClick={() => setShowUpload(false)}>
              <X className="h-4 w-4" />
            </Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Input
              placeholder="Tower name"
              value={form.towerName}
              onChange={(e) => setForm({ ...form, towerName: e.target.value })}
            />
            <Input
              placeholder="Floor"
              type="number"
              value={form.floor}
              onChange={(e) => setForm({ ...form, floor: e.target.value })}
            />
            <Input
              placeholder="Direction (N/S/E/W)"
              value={form.direction}
              onChange={(e) => setForm({ ...form, direction: e.target.value })}
            />
            <Input
              placeholder="Photo URL *"
              value={form.photoUrl}
              onChange={(e) => setForm({ ...form, photoUrl: e.target.value })}
              className="sm:col-span-2"
            />
            <Input
              placeholder="Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div className="flex justify-end">
            <Button onClick={handleUpload} disabled={!form.photoUrl || submitting}>
              {submitting ? 'Uploading…' : 'Upload'}
            </Button>
          </div>
        </div>
      )}

      {/* Photo grid grouped by tower */}
      {photos.length === 0 ? (
        <EmptyState
          icon={<Camera className="h-8 w-8 text-muted-foreground" />}
          message="No photos for this month"
          description="Upload construction photos to track progress visually."
          action={
            <Button onClick={() => setShowUpload(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Upload Photo
            </Button>
          }
        />
      ) : (
        Object.entries(groupedByTower).map(([tower, towerPhotos]) => (
          <div key={tower} className="space-y-3">
            <h2 className="text-lg font-semibold">{tower}</h2>
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {towerPhotos.map((photo) => (
                <div
                  key={photo.id}
                  className="group rounded-lg border overflow-hidden bg-background hover:shadow-md transition-shadow"
                >
                  <div className="aspect-video bg-muted relative overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.photoUrl}
                      alt={photo.description || 'Construction photo'}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-3 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">
                        {photo.towerName || 'General'}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {formatIST(photo.takenAt)}
                      </span>
                    </div>
                    <div className="flex gap-3 text-xs text-muted-foreground">
                      {photo.floor != null && <span>Floor {photo.floor}</span>}
                      {photo.direction && <span>{photo.direction}</span>}
                    </div>
                    {photo.description && (
                      <p className="text-xs text-muted-foreground line-clamp-2">
                        {photo.description}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
