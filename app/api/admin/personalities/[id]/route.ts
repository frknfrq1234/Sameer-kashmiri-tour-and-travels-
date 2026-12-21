import { personalitiesCrud } from "@/lib/crud-resources";

export const dynamic = "force-dynamic";
export const PUT = personalitiesCrud.update;
export const PATCH = personalitiesCrud.update;
export const DELETE = personalitiesCrud.remove;
