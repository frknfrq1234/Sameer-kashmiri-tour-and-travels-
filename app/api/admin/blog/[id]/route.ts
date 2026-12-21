import { blogCrud } from "@/lib/crud-resources";

export const dynamic = "force-dynamic";
export const PUT = blogCrud.update;
export const PATCH = blogCrud.update;
export const DELETE = blogCrud.remove;
