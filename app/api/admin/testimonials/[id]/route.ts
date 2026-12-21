import { testimonialsCrud } from "@/lib/crud-resources";

export const dynamic = "force-dynamic";
export const PUT = testimonialsCrud.update;
export const PATCH = testimonialsCrud.update;
export const DELETE = testimonialsCrud.remove;
