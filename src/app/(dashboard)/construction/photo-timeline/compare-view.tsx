'use client';

import { useEffect, useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Camera } from 'lucide-react';
import { EmptyState } from '@/components/shared/empty-state';
import { formatIST } from '@/utils/format-date';

interface Photo {
  id: string;
  towerName: string | null;
  floor: number | null;
  direction: string | null;
  photoUrl: string;
  description: string | null;
  takenAt: string;
}

interface CompareViewProps {
  projectId: string;
  currentMonth: number;
  currentYear: number;
}

function getMonthLabel(m: number, y: number) {
  return new Date(y, m - 1).toLocaleString('en-IN', { month: 'short', year: 'numeric' });
}

function prevMonth(m: number, y: number): [number, number] {
  return m === 1 ? [12, y - 1] : [m - 1, y];
}

function nextMonth(m: number, y: number): [number, number] {
  return m === 12 ? [1, y + 1] : [m + 1, y];
}

export default function CompareView({ projectId, currentMonth, currentYear }: CompareViewProps) {
  const [leftM, leftY] = prevMonth(currentMonth, currentYear);
  const [leftMonth, setLeftMonth] = useState(leftM);
  const [leftYear, setLeftYear] = useState(leftY);
  const [rightMonth, setRightMonth] = useState(currentMonth);
  const [rightYear, setRightYear] = useState(currentYear);
  const [leftPhotos, setLeftPhotos] = useState<Photo[]>([]);
  const [rightPhotos, setRightPhotos] = useState<Photo[]>([]);
  const [loadingLeft, setLoadingLeft] = useState(true);
  const [loadingRight, setLoadingRight] = useState(true);

  const fetchSide = useCallback(
    async (month: number, year: number, setter: (p: Photo[]) => void, setLoading: (b: boolean) => void) => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ projectId, month: String(month), year: String(year) });
        const res = await fetch(`/api/construction/photos?${params}`);
        if (!res.ok) throw new Error('Failed');
        const json = await res.json();
        setter(json.data);
      } catch {
        setter([]);
      } finally {
        setLoading(false);
      }
    },
    [projectId]
  );

  useEffect(() => {
    fetchSide(leftMonth, leftYear, setLeftPhotos, setLoadingLeft);
  }, [leftMonth, leftYear, fetchSide]);

  useEffect(() => {
    fetchSide(rightMonth, rightYear, setRightPhotos, setLoadingRight);
  }, [rightMonth, rightYear, fetchSide]);

  const navigateLeft = (dir: 'prev' | 'next') => {
    const [m, y] = dir === 'prev' ? prevMonth(leftMonth, leftYear) : nextMonth(leftMonth, leftYear);
    setLeftMonth(m);
    setLeftYear(y);
  };

  const navigateRight = (dir: 'prev' | 'next') => {
    const [m, y] = dir === 'prev' ? prevMonth(rightMonth, rightYear) : nextMonth(rightMonth, rightYear);
    setRightMonth(m);
    setRightYear(y);
  };

  const renderSide = (photos: Photo[], loading: boolean) => {
    if (loading) {
      return (
        <div className="flex items-center justify-center h-64 text-sm text-muted-foreground">
          Loading…
        </div>
      );
    }
    if (photos.length === 0) {
      return (
        <EmptyState
          icon={<Camera className="h-6 w-6 text-muted-foreground" />}
          message="No photos"
          className="min-h-[200px]"
        />
      );
    }
    return (
      <div className="grid gap-3 grid-cols-1 sm:grid-cols-2">
        {photos.map((photo) => (
          <div key={photo.id} className="rounded-lg border overflow-hidden">
            <div className="aspect-video bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.photoUrl}
                alt={photo.description || 'Photo'}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-2 space-y-0.5 text-xs">
              <div className="font-medium">{photo.towerName || 'General'}</div>
              <div className="text-muted-foreground">
                {photo.floor != null && `Floor ${photo.floor}`}
                {photo.direction && ` · ${photo.direction}`}
                {' · '}
                {formatIST(photo.takenAt)}
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* Left panel */}
      <div className="space-y-3">
        <div className="flex items-center justify-center gap-3">
          <Button variant="outline" size="sm" onClick={() => navigateLeft('prev')}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm font-medium min-w-[100px] text-center">
            {getMonthLabel(leftMonth, leftYear)}
          </span>
          <Button variant="outline" size="sm" onClick={() => navigateLeft('next')}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        {renderSide(leftPhotos, loadingLeft)}
      </div>

      {/* Right panel */}
      <div className="space-y-3">
        <div className="flex items-center justify-center gap-3">
          <Button variant="outline" size="sm" onClick={() => navigateRight('prev')}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm font-medium min-w-[100px] text-center">
            {getMonthLabel(rightMonth, rightYear)}
          </span>
          <Button variant="outline" size="sm" onClick={() => navigateRight('next')}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        {renderSide(rightPhotos, loadingRight)}
      </div>
    </div>
  );
}
