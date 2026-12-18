import { redirect } from "next/navigation";
import { getSession } from "@/shared/auth/session";
import LoginScreen from "@/ui/login/LoginScreen";

export default async function LoginPage() {
  if ((await getSession()) === "registration") {
    redirect("/complete-register");
  }

  return <LoginScreen />;
}
