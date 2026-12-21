import { destinationsCrud } from "@/lib/crud-resources";

export const dynamic = "force-dynamic";
export const PUT = destinationsCrud.update;
export const PATCH = destinationsCrud.update;
export const DELETE = destinationsCrud.remove;
