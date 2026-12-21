import { vehiclesCrud } from "@/lib/crud-resources";

export const dynamic = "force-dynamic";
export const GET = vehiclesCrud.getAll;
export const POST = vehiclesCrud.create;
