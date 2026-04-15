import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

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

function getCurrentFY(): string {
  const now = new Date();
  const year = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
  return `${year}-${year + 1}`;
}

interface CostAlert {
  category: string;
  projectId: string;
  projectName: string;
  percentage: string;
  allocated: string;
  spent: string;
  overage: string;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');

    const projectWhere = projectId ? { id: projectId } : {};
    const projects = await prisma.project.findMany({
      where: projectWhere,
      select: { id: true, name: true },
    });

    const alerts: CostAlert[] = [];
    const fy = getCurrentFY();

    for (const project of projects) {
      const pid = project.id;

      const budgets = await prisma.budget.findMany({
        where: { projectId: pid, financialYear: fy },
        select: { category: true, allocatedAmount: true },
      });

      const budgetMap = new Map<string, number>();
      for (const b of budgets) {
        budgetMap.set(b.category, Number(b.allocatedAmount));
      }

      if (budgetMap.size === 0) {
        const boqItems = await prisma.bOQItem.findMany({
          where: { projectId: pid },
          select: { activity: true, totalAmount: true },
        });
        for (const item of boqItems) {
          const cat = mapBoqToCategory(item.activity);
          budgetMap.set(cat, (budgetMap.get(cat) ?? 0) + Number(item.totalAmount));
        }
      }

      if (budgetMap.size === 0) continue;

      const vendorInvoices = await prisma.vendorInvoice.findMany({
        where: { projectId: pid },
        select: { amount: true, vendor: { select: { category: true } } },
      });

      const spentMap = new Map<string, number>();
      for (const vi of vendorInvoices) {
        const cat = vi.vendor.category;
        spentMap.set(cat, (spentMap.get(cat) ?? 0) + Number(vi.amount));
      }

      const raBills = await prisma.rABill.findMany({
        where: { workOrder: { projectId: pid } },
        select: {
          grossAmount: true,
          contractor: { select: { trade: true } },
        },
      });
      for (const rb of raBills) {
        const cat = mapBoqToCategory(rb.contractor.trade);
        spentMap.set(cat, (spentMap.get(cat) ?? 0) + Number(rb.grossAmount));
      }

      for (const [category, allocated] of budgetMap.entries()) {
        if (allocated <= 0) continue;
        const spent = spentMap.get(category) ?? 0;
        const utilization = (spent / allocated) * 100;

        if (utilization >= 80) {
          alerts.push({
            category,
            projectId: pid,
            projectName: project.name,
            percentage: utilization.toFixed(1),
            allocated: String(allocated),
            spent: String(spent),
            overage: String(Math.max(0, spent - allocated)),
          });
        }
      }
    }

    alerts.sort((a, b) => parseFloat(b.percentage) - parseFloat(a.percentage));

    return apiSuccess({ alerts });
  } catch (error) {
    return apiServerError(error);
  }
}
