import { prisma } from '@/lib/prisma';

/**
 * Configurable approval workflow engine.
 *
 * Each workflow defines a chain of approval steps. When an entity (PO, RA Bill, etc.)
 * needs approval, the engine determines the next approver based on the current step.
 */

export interface ApprovalStep {
  order: number;
  roleName: string;
  label: string;
  required: boolean;
}

export interface ApprovalWorkflowConfig {
  entityType: string;
  steps: ApprovalStep[];
}

const WORKFLOWS: Record<string, ApprovalWorkflowConfig> = {
  PURCHASE_ORDER: {
    entityType: 'PURCHASE_ORDER',
    steps: [
      { order: 1, roleName: 'SITE_ENGINEER', label: 'Site Engineer Review', required: true },
      { order: 2, roleName: 'PROJECT_MANAGER', label: 'Project Manager Approval', required: true },
      { order: 3, roleName: 'FINANCE_MANAGER', label: 'Finance Approval', required: true },
    ],
  },
  RA_BILL: {
    entityType: 'RA_BILL',
    steps: [
      { order: 1, roleName: 'SITE_ENGINEER', label: 'Site Verification', required: true },
      { order: 2, roleName: 'PROJECT_MANAGER', label: 'PM Approval', required: true },
      { order: 3, roleName: 'FINANCE_MANAGER', label: 'Finance Verification', required: true },
      { order: 4, roleName: 'ORG_ADMIN', label: 'Management Approval', required: false },
    ],
  },
  VENDOR_INVOICE: {
    entityType: 'VENDOR_INVOICE',
    steps: [
      { order: 1, roleName: 'STORE_MANAGER', label: 'GRN Verification', required: true },
      { order: 2, roleName: 'PROJECT_MANAGER', label: 'PM Approval', required: true },
      { order: 3, roleName: 'FINANCE_MANAGER', label: 'Finance Processing', required: true },
    ],
  },
  LEAVE_REQUEST: {
    entityType: 'LEAVE_REQUEST',
    steps: [
      { order: 1, roleName: 'PROJECT_MANAGER', label: 'Manager Approval', required: true },
    ],
  },
  MATERIAL_REQUISITION: {
    entityType: 'MATERIAL_REQUISITION',
    steps: [
      { order: 1, roleName: 'SITE_ENGINEER', label: 'Site Engineer Review', required: true },
      { order: 2, roleName: 'PROJECT_MANAGER', label: 'PM Approval', required: true },
      { order: 3, roleName: 'STORE_MANAGER', label: 'Store Issue', required: true },
    ],
  },
};

export function getWorkflow(entityType: string): ApprovalWorkflowConfig | null {
  return WORKFLOWS[entityType] || null;
}

export function getNextStep(entityType: string, currentStep: number): ApprovalStep | null {
  const wf = WORKFLOWS[entityType];
  if (!wf) return null;
  return wf.steps.find((s) => s.order === currentStep + 1) || null;
}

export function isApprovalComplete(entityType: string, completedSteps: number): boolean {
  const wf = WORKFLOWS[entityType];
  if (!wf) return true;
  const requiredSteps = wf.steps.filter((s) => s.required);
  return completedSteps >= requiredSteps.length;
}

export function canUserApprove(entityType: string, currentStep: number, userRole: string): boolean {
  const nextStep = getNextStep(entityType, currentStep);
  if (!nextStep) return false;

  const roleHierarchy: Record<string, string[]> = {
    SUPER_ADMIN: ['SUPER_ADMIN', 'ORG_ADMIN', 'PROJECT_MANAGER', 'FINANCE_MANAGER', 'SITE_ENGINEER', 'STORE_MANAGER'],
    ORG_ADMIN: ['ORG_ADMIN', 'PROJECT_MANAGER', 'FINANCE_MANAGER', 'SITE_ENGINEER', 'STORE_MANAGER'],
    PROJECT_MANAGER: ['PROJECT_MANAGER', 'SITE_ENGINEER', 'STORE_MANAGER'],
  };

  if (userRole === nextStep.roleName) return true;
  return roleHierarchy[userRole]?.includes(nextStep.roleName) ?? false;
}

export interface ApprovalAction {
  entityType: string;
  entityId: string;
  action: 'APPROVE' | 'REJECT' | 'RETURN';
  userId: string;
  userRole: string;
  remarks?: string;
  currentStep: number;
}

export async function processApproval(action: ApprovalAction): Promise<{
  success: boolean;
  newStep: number;
  isComplete: boolean;
  nextApprover?: string;
  error?: string;
}> {
  if (!canUserApprove(action.entityType, action.currentStep, action.userRole)) {
    return { success: false, newStep: action.currentStep, isComplete: false, error: 'Not authorized to approve at this step' };
  }

  const wf = getWorkflow(action.entityType);
  if (!wf) return { success: false, newStep: action.currentStep, isComplete: false, error: 'No workflow configured' };

  await prisma.auditLog.create({
    data: {
      action: `${action.entityType}_${action.action}`,
      entity: action.entityType,
      entityId: action.entityId,
      userId: action.userId,
      newValue: {
        step: action.currentStep + 1,
        action: action.action,
        remarks: action.remarks || null,
        approverRole: action.userRole,
      },
    },
  });

  if (action.action === 'REJECT') {
    return { success: true, newStep: -1, isComplete: false };
  }

  if (action.action === 'RETURN') {
    return { success: true, newStep: Math.max(0, action.currentStep - 1), isComplete: false };
  }

  const newStep = action.currentStep + 1;
  const complete = isApprovalComplete(action.entityType, newStep);
  const next = getNextStep(action.entityType, newStep);

  return {
    success: true,
    newStep,
    isComplete: complete,
    nextApprover: next?.roleName,
  };
}

export function getWorkflowStatus(entityType: string, currentStep: number): {
  steps: Array<ApprovalStep & { status: 'completed' | 'current' | 'pending' }>;
  percentComplete: number;
} {
  const wf = getWorkflow(entityType);
  if (!wf) return { steps: [], percentComplete: 100 };

  const steps = wf.steps.map((step) => ({
    ...step,
    status: step.order <= currentStep
      ? 'completed' as const
      : step.order === currentStep + 1
        ? 'current' as const
        : 'pending' as const,
  }));

  const total = wf.steps.filter((s) => s.required).length;
  const done = Math.min(currentStep, total);
  const percentComplete = total > 0 ? Math.round((done / total) * 100) : 100;

  return { steps, percentComplete };
}
