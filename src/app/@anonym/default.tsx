import { redirect } from "next/navigation";
import { getSession } from "@/shared/auth/session";

export default async function DefaultAnonymous() {
  redirect((await getSession()) === "registration" ? "/complete-register" : "/");
}
