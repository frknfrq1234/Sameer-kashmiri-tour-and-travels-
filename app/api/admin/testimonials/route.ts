import { testimonialsCrud } from "@/lib/crud-resources";

export const dynamic = "force-dynamic";
export const GET = testimonialsCrud.getAll;
export const POST = testimonialsCrud.create;
