import { NextRequest, NextResponse } from 'next/server';

/**
 * Mock S3 upload endpoint — only active when MOCK_SERVICES=true.
 * The resume upload UI sends a PUT to the presigned URL returned by
 * /api/resume/upload. In local dev that URL points here instead of S3.
 */
export async function PUT(request: NextRequest) {
  if (process.env.MOCK_SERVICES !== 'true') {
    return NextResponse.json({ error: 'Not available in production' }, { status: 404 });
  }

  // Drain the body so the client doesn't hang
  await request.arrayBuffer();

  return new NextResponse(null, { status: 200 });
}

// Also accept OPTIONS for preflight
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'PUT, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}
