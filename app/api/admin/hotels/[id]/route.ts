import { hotelsCrud } from "@/lib/crud-resources";

export const dynamic = "force-dynamic";
export const PUT = hotelsCrud.update;
export const PATCH = hotelsCrud.update;
export const DELETE = hotelsCrud.remove;
