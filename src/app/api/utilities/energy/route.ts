import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

function monthRange(year: number, month: number) {
  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 0, 23, 59, 59, 999);
  return { start, end };
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const month = parseInt(searchParams.get('month') || String(new Date().getMonth() + 1));
    const year = parseInt(searchParams.get('year') || String(new Date().getFullYear()));

    if (!projectId) return apiError('projectId is required');

    const meters = await prisma.utilityMeter.findMany({ where: { projectId } });
    const meterIds = meters.map((m) => m.id);
    const meterMap = new Map(meters.map((m) => [m.id, m]));

    // Fetch 6 months of readings and DG logs in a single pass
    const sixMonthsAgo = new Date(year, month - 7, 1);
    const currentEnd = monthRange(year, month).end;

    const [allReadings, allDgLogs] = await prisma.$transaction([
      prisma.meterReading.findMany({
        where: {
          meterId: { in: meterIds },
          readingDate: { gte: sixMonthsAgo, lte: currentEnd },
        },
      }),
      prisma.dGFuelLog.findMany({
        where: {
          projectId,
          fillDate: { gte: sixMonthsAgo, lte: currentEnd },
        },
      }),
    ]);

    // Current month data
    const { start: curStart, end: curEnd } = monthRange(year, month);

    const curReadings = allReadings.filter((r) => {
      const d = new Date(r.readingDate);
      return d >= curStart && d <= curEnd;
    });
    const curDgLogs = allDgLogs.filter((d) => {
      const dt = new Date(d.fillDate);
      return dt >= curStart && dt <= curEnd;
    });

    let totalElectricity = 0;
    let totalWater = 0;
    const electricityByMeter: {
      meterId: string;
      meterNumber: string;
      location: string | null;
      consumption: number;
    }[] = [];
    const waterByMeter: {
      meterId: string;
      meterNumber: string;
      location: string | null;
      consumption: number;
    }[] = [];

    for (const reading of curReadings) {
      const meter = meterMap.get(reading.meterId);
      if (!meter) continue;
      const mt = meter.meterType.toUpperCase();
      if (mt === 'ELECTRICITY' || mt === 'ELECTRIC' || mt === 'EB') {
        totalElectricity += reading.consumption;
        electricityByMeter.push({
          meterId: meter.id,
          meterNumber: meter.meterNumber,
          location: meter.location,
          consumption: reading.consumption,
        });
      } else if (mt === 'WATER') {
        totalWater += reading.consumption;
        waterByMeter.push({
          meterId: meter.id,
          meterNumber: meter.meterNumber,
          location: meter.location,
          consumption: reading.consumption,
        });
      }
    }

    const dgTotalHours = curDgLogs.reduce((s, d) => s + (d.runningHours ?? 0), 0);
    const dgTotalFuel = curDgLogs.reduce((s, d) => s + d.litres, 0);
    const dgTotalCost = curDgLogs.reduce((s, d) => s + Number(d.totalCost), 0);

    const unitCount = await prisma.unit.count({
      where: {
        tower: { projectId },
        status: { in: ['BOOKED', 'SOLD', 'OCCUPIED', 'LEASED'] },
      },
    });

    const daysInMonth = new Date(year, month, 0).getDate();
    const totalHoursInMonth = daysInMonth * 24;
    const municipalHours = Math.max(0, totalHoursInMonth - dgTotalHours);
    const costPerUnit = unitCount > 0 ? Math.round(dgTotalCost / unitCount) : 0;

    // Build 6-month trend
    const trend: {
      month: string;
      electricity: number;
      water: number;
      dgHours: number;
      dgCost: number;
    }[] = [];

    for (let i = 5; i >= 0; i--) {
      let tMonth = month - i;
      let tYear = year;
      if (tMonth <= 0) {
        tMonth += 12;
        tYear -= 1;
      }
      const { start: tStart, end: tEnd } = monthRange(tYear, tMonth);

      let elec = 0;
      let wat = 0;
      for (const r of allReadings) {
        const d = new Date(r.readingDate);
        if (d < tStart || d > tEnd) continue;
        const m = meterMap.get(r.meterId);
        if (!m) continue;
        const mt = m.meterType.toUpperCase();
        if (mt === 'ELECTRICITY' || mt === 'ELECTRIC' || mt === 'EB') elec += r.consumption;
        else if (mt === 'WATER') wat += r.consumption;
      }

      let dgH = 0;
      let dgC = 0;
      for (const d of allDgLogs) {
        const dt = new Date(d.fillDate);
        if (dt < tStart || dt > tEnd) continue;
        dgH += d.runningHours ?? 0;
        dgC += Number(d.totalCost);
      }

      const label = tStart.toLocaleString('en-IN', { month: 'short' }) + ' ' + String(tYear).slice(-2);
      trend.push({
        month: label,
        electricity: Math.round(elec),
        water: Math.round(wat),
        dgHours: Math.round(dgH * 10) / 10,
        dgCost: dgC,
      });
    }

    return apiSuccess({
      month,
      year,
      electricity: { total: Math.round(totalElectricity), byMeter: electricityByMeter },
      water: { total: Math.round(totalWater), byMeter: waterByMeter },
      dg: {
        totalHours: Math.round(dgTotalHours * 10) / 10,
        totalFuel: Math.round(dgTotalFuel),
        totalCost: dgTotalCost,
        municipalHours: Math.round(municipalHours * 10) / 10,
      },
      costPerUnit,
      unitCount,
      trend,
    });
  } catch (error) {
    return apiServerError(error);
  }
}
