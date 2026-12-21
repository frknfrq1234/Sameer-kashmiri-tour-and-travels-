import { faqsCrud } from "@/lib/crud-resources";

export const dynamic = "force-dynamic";
export const PUT = faqsCrud.update;
export const PATCH = faqsCrud.update;
export const DELETE = faqsCrud.remove;
