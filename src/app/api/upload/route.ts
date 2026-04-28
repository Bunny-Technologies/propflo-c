import { NextRequest, NextResponse } from 'next/server';
import { withAuth, type AuthContext } from '@/lib/api-auth';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError } from '@/lib/api-error';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import crypto from 'crypto';

const MAX_SIZE = 10 * 1024 * 1024; // 10 MB
const ALLOWED_TYPES = new Set([
  'image/jpeg', 'image/png', 'image/webp', 'image/gif',
  'application/pdf',
  'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/csv', 'text/plain',
]);

async function handler(req: NextRequest, ctx: AuthContext) {
  const formData = await req.formData();
  const file = formData.get('file') as File | null;
  const category = (formData.get('category') as string) || 'GENERAL';
  const projectId = formData.get('projectId') as string | null;
  const entityType = formData.get('entityType') as string | null;
  const entityId = formData.get('entityId') as string | null;

  if (!file) return apiError('No file provided');
  if (file.size > MAX_SIZE) return apiError(`File too large. Maximum size is ${MAX_SIZE / 1024 / 1024}MB`);
  if (!ALLOWED_TYPES.has(file.type)) return apiError(`File type '${file.type}' not allowed`);

  const ext = file.name.split('.').pop() || 'bin';
  const hash = crypto.randomBytes(16).toString('hex');
  const filename = `${Date.now()}-${hash}.${ext}`;
  const uploadDir = path.join(process.cwd(), 'public', 'uploads', category.toLowerCase());

  await mkdir(uploadDir, { recursive: true });
  const buffer = Buffer.from(await file.arrayBuffer());
  const filePath = path.join(uploadDir, filename);
  await writeFile(filePath, buffer);

  const publicUrl = `/uploads/${category.toLowerCase()}/${filename}`;

  const doc = await prisma.documentFile.create({
    data: {
      projectId: projectId || undefined,
      name: file.name,
      type: 'OTHER',
      fileUrl: publicUrl,
      fileSize: file.size,
      mimeType: file.type,
      uploadedById: ctx.userId,
    },
  });

  return apiSuccess({ document: doc, url: publicUrl }, 201);
}

export const POST = withAuth(handler);
