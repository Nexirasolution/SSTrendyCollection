import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { dbConnect } from '@/lib/mongodb';
import Order from '@/models/Order';
import { requireAdmin } from '@/lib/apiAuth';

// Public: track/view a single order (used on order-success page)
export async function GET(req, { params }) {
  await dbConnect();
  const { id } = params;

  // Fix 1: querying _id with a non-ObjectId string like "SSTS001" throws a
  // CastError inside $or, so only search _id when the value is a valid ObjectId.
  const conditions = [{ orderNumber: id.toUpperCase() }];
  const byObjectId = mongoose.isValidObjectId(id);
  if (byObjectId) conditions.push({ _id: id });

  const order = await Order.findOne({ $or: conditions });
  if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 });

  // Fix 2: SSTS001, SSTS002... are guessable, so anyone could loop through them
  // and read customers' names, phones and addresses. Full details are returned
  // only for the unguessable _id, or when the phone number matches.
  const phone = new URL(req.url).searchParams.get('phone') || '';
  const phoneMatches = phone && order.customer?.phone && phone.slice(-10) === order.customer.phone.slice(-10);

  if (byObjectId && String(order._id) === id || phoneMatches) {
    return NextResponse.json({ order });
  }

  const { orderNumber, status, paymentStatus, courier, createdAt } = order;
  return NextResponse.json({ order: { orderNumber, status, paymentStatus, courier, createdAt } });
}

export const PUT = requireAdmin(async (req, { params }) => {
  await dbConnect();
  const body = await req.json();
  delete body.orderNumber; // order numbers must never be edited
  const order = await Order.findByIdAndUpdate(params.id, body, { new: true });
  if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 });
  return NextResponse.json({ order });
});