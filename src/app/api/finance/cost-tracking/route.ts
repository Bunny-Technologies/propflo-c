import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

type TrafficLight = 'GREEN' | 'AMBER' | 'RED';

interface CategoryRow {
  category: string;
  boqEstimate: string;
  actualSpent: string;
  variance: string;
  variancePercent: string;
  status: TrafficLight;
}

const VENDOR_CATEGORY_VALUES = [
  'CIVIL', 'ELECTRICAL', 'PLUMBING', 'PAINTING', 'FLOORING',
  'ELEVATOR', 'HVAC', 'SECURITY', 'LANDSCAPING', 'INTERIORS',
  'WATERPROOFING', 'PEST_CONTROL', 'STRUCTURAL', 'CEMENT_DEALER',
  'STEEL_SUPPLIER', 'SAND_SUPPLIER', 'AGGREGATE_SUPPLIER',
  'READY_MIX', 'OTHER',
] as const;

const BOQ_CATEGORY_MAP: Record<string, string[]> = {
  CIVIL: ['Civil Work', 'Civil', 'RCC', 'Brickwork', 'Plastering', 'Excavation', 'Foundation', 'Basement', 'Slab'],
  ELECTRICAL: ['Electrical', 'Wiring', 'Panel'],
  PLUMBING: ['Plumbing', 'Sanitary', 'Drainage', 'Water Supply'],
  PAINTING: ['Painting', 'Paint'],
  FLOORING: ['Flooring', 'Tiles', 'Marble', 'Granite', 'Vitrified'],
  ELEVATOR: ['Elevator', 'Lift'],
  HVAC: ['HVAC', 'AC', 'Air Conditioning', 'Ventilation'],
  SECURITY: ['Security', 'CCTV', 'Access Control', 'Fire'],
  LANDSCAPING: ['Landscaping', 'Garden', 'Horticulture'],
  INTERIORS: ['Interior', 'Carpentry', 'Joinery', 'False Ceiling'],
  WATERPROOFING: ['Waterproofing', 'Water Proofing'],
  PEST_CONTROL: ['Pest Control', 'Termite'],
  STRUCTURAL: ['Structural', 'Steel Structural'],
  CEMENT_DEALER: ['Cement'],
  STEEL_SUPPLIER: ['Steel', 'TMT', 'Reinforcement'],
  SAND_SUPPLIER: ['Sand', 'M Sand'],
  AGGREGATE_SUPPLIER: ['Aggregate', 'Gravel', 'Jelly'],
  READY_MIX: ['Ready Mix', 'RMC', 'Concrete'],
};

function mapBoqToCategory(activity: string): string {
  const lower = activity.toLowerCase();
  for (const [cat, keywords] of Object.entries(BOQ_CATEGORY_MAP)) {
    if (keywords.some((kw) => lower.includes(kw.toLowerCase()))) {
      return cat;
    }
  }
  return 'OTHER';
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');

    if (!projectId) {
      return apiError('projectId is required');
    }

    const boqItems = await prisma.bOQItem.findMany({
      where: { projectId },
      select: { activity: true, totalAmount: true },
    });

    const boqByCategory = new Map<string, number>();
    for (const item of boqItems) {
      const cat = mapBoqToCategory(item.activity);
      boqByCategory.set(cat, (boqByCategory.get(cat) ?? 0) + Number(item.totalAmount));
    }

    const vendorInvoices = await prisma.vendorInvoice.findMany({
      where: { projectId },
      select: { amount: true, vendor: { select: { category: true } } },
    });

    const actualByCategory = new Map<string, number>();
    for (const vi of vendorInvoices) {
      const cat = vi.vendor.category;
      actualByCategory.set(cat, (actualByCategory.get(cat) ?? 0) + Number(vi.amount));
    }

    const raBills = await prisma.rABill.findMany({
      where: { workOrder: { projectId } },
      select: {
        grossAmount: true,
        contractor: { select: { trade: true } },
      },
    });
    for (const rb of raBills) {
      const cat = mapBoqToCategory(rb.contractor.trade);
      actualByCategory.set(cat, (actualByCategory.get(cat) ?? 0) + Number(rb.grossAmount));
    }

    const allCategories = new Set([
      ...boqByCategory.keys(),
      ...actualByCategory.keys(),
      ...VENDOR_CATEGORY_VALUES,
    ]);

    const rows: CategoryRow[] = [];
    for (const category of allCategories) {
      const boq = boqByCategory.get(category) ?? 0;
      const actual = actualByCategory.get(category) ?? 0;
      if (boq === 0 && actual === 0) continue;

      const variance = boq - actual;
      const variancePercent = boq > 0 ? (variance / boq) * 100 : (actual > 0 ? -100 : 0);

      let status: TrafficLight = 'GREEN';
      if (variancePercent < -10) status = 'RED';
      else if (variancePercent < 0) status = 'AMBER';

      rows.push({
        category,
        boqEstimate: String(boq),
        actualSpent: String(actual),
        variance: String(variance),
        variancePercent: variancePercent.toFixed(1),
        status,
      });
    }

    rows.sort((a, b) => Number(b.actualSpent) - Number(a.actualSpent));

    const totalBoq = rows.reduce((s, r) => s + Number(r.boqEstimate), 0);
    const totalActual = rows.reduce((s, r) => s + Number(r.actualSpent), 0);
    const totalVariance = totalBoq - totalActual;
    const totalVariancePercent = totalBoq > 0 ? (totalVariance / totalBoq) * 100 : 0;

    return apiSuccess({
      categories: rows,
      summary: {
        totalBoq: String(totalBoq),
        totalActual: String(totalActual),
        totalVariance: String(totalVariance),
        totalVariancePercent: totalVariancePercent.toFixed(1),
      },
    });
  } catch (error) {
    return apiServerError(error);
  }
}
