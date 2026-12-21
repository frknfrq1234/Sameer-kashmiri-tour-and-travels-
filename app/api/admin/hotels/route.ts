import { hotelsCrud } from "@/lib/crud-resources";

export const dynamic = "force-dynamic";
export const GET = hotelsCrud.getAll;
export const POST = hotelsCrud.create;
