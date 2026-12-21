// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;

export function mapBooking(r: Row) {
  return {
    id: Number(r.id),
    reference: String(r.reference || ''),
    customerId: r.customer_id ? Number(r.customer_id) : null,
    enquiryType: String(r.enquiry_type || 'tour'),
    name: String(r.name || ''),
    phone: String(r.phone || ''),
    email: String(r.email || ''),
    arrivalDate: r.arrival_date ? String(r.arrival_date) : '',
    departureDate: r.departure_date ? String(r.departure_date) : '',
    adults: Number(r.adults || 0),
    children: Number(r.children || 0),
    preferredDestination: String(r.preferred_destination || ''),
    packageId: r.package_id ? Number(r.package_id) : null,
    packageName: String(r.package_name || ''),
    hotelCategory: String(r.hotel_category || ''),
    selectedHotel: String(r.selected_hotel || ''),
    selectedVehicle: String(r.selected_vehicle || ''),
    specialRequirements: String(r.special_requirements || ''),
    message: String(r.message || ''),
    status: String(r.status || 'New'),
    internalNotes: String(r.internal_notes || ''),
    emailStatus: String(r.email_status || 'not_sent'),
    source: String(r.source || 'website'),
    createdAt: String(r.created_at || ''),
    updatedAt: String(r.updated_at || '')
  };
}
export type AdminBooking = ReturnType<typeof mapBooking>;

export function buildBookingFilter(whereParts: string[], params: (string | number)[], query: URLSearchParams) {
  const q = (query.get('q') || '').trim().slice(0, 120);
  const status = (query.get('status') || '').trim();
  const type = (query.get('type') || '').trim();
  const from = (query.get('from') || '').trim();
  const to = (query.get('to') || '').trim();

  if (q) {
    whereParts.push('(reference LIKE ? OR name LIKE ? OR phone LIKE ? OR email LIKE ? OR package_name LIKE ? OR preferred_destination LIKE ? OR message LIKE ? OR selected_hotel LIKE ? OR selected_vehicle LIKE ?)');
    const like = `%${q}%`;
    for (let i = 0; i < 9; i++) params.push(like);
  }
  if (status && ['New', 'Pending', 'Confirmed', 'Completed', 'Cancelled'].includes(status)) {
    whereParts.push('status = ?');
    params.push(status);
  }
  if (type === 'contact') {
    whereParts.push("enquiry_type = 'contact'");
  } else if (type === 'tour') {
    whereParts.push("enquiry_type != 'contact'");
  } else if (['transport', 'hotel'].includes(type)) {
    whereParts.push('enquiry_type = ?');
    params.push(type);
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(from)) {
    whereParts.push("datetime(created_at) >= datetime(?)");
    params.push(from + ' 00:00:00');
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(to)) {
    whereParts.push("datetime(created_at) <= datetime(?)");
    params.push(to + ' 23:59:59');
  }
  return whereParts.length ? ' WHERE ' + whereParts.join(' AND ') : '';
}
