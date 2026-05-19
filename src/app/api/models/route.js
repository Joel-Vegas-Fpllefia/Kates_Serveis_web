import { NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma.js';

export async function GET() { return NextResponse.json([]); }
