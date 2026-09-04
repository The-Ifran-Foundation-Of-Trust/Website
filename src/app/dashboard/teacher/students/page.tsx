import { redirect } from "next/navigation";

export default function TeacherStudentsRedirectPage() {
  redirect("/dashboard/teacher/manage");
}
