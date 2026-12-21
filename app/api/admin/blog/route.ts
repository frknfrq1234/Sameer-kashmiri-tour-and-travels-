import { blogCrud } from "@/lib/crud-resources";

export const dynamic = "force-dynamic";
export const GET = blogCrud.getAll;
export const POST = blogCrud.create;
