import { redirect } from "next/navigation";

/** Legacy route — content editing moves into product/collection admin. */
export default function AdminContentRedirect() {
  redirect("/admin/products");
}
