import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { enquirySchema } from '@/lib/validation';
import Enquiry from '@/models/Enquiry';

export async function POST(request) {
  try {
    const body = await request.json();
    const parsed = enquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Please check the form fields and try again.' },
        { status: 400 }
      );
    }

    await connectDB();
    const created = await Enquiry.create({
      ...parsed.data,
      status: 'new',
    });

    return NextResponse.json(
      {
        ok: true,
        id: created._id.toString(),
        message: 'Thank you for reaching out. Our team has received your submission.',
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('POST /api/enquiries error:', err);
    return NextResponse.json(
      { error: 'Unable to submit your request right now. Please try again shortly.' },
      { status: 500 }
    );
  }
}
