import { packagesCrud } from "@/lib/crud-resources";

export const dynamic = "force-dynamic";
export const PUT = packagesCrud.update;
export const PATCH = packagesCrud.update;
export const DELETE = packagesCrud.remove;
