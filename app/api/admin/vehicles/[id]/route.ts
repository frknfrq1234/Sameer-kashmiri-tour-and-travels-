import { vehiclesCrud } from "@/lib/crud-resources";

export const dynamic = "force-dynamic";
export const PUT = vehiclesCrud.update;
export const PATCH = vehiclesCrud.update;
export const DELETE = vehiclesCrud.remove;
