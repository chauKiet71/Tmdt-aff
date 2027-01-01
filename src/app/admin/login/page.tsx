import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { isAdmin, loginIsSetUp } from "@/lib/destry/session";

export default async function LoginRoute() {
  if (await isAdmin()) redirect("/admin");
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-4 py-12">
      <h1 className="mb-6 font-[family-name:var(--font-montserrat)] text-2xl font-semibold text-neutral-900">Quản trị Velore</h1>
      {loginIsSetUp() ? <LoginForm /> : (
        <p className="leading-7">Chưa có mật khẩu quản trị. Hãy đặt <code>ADMIN_PASSWORD</code> trong file <code>.env.local</code> rồi khởi động lại trang web.</p>
      )}
    </main>
  );
}
