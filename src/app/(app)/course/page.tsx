import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import CoursePage from "@/services/app/page/course";

export const metadata = buildMetadata({ title: "코스", description: "나오는 차례와 값, 못 먹는 재료를 고르면 바뀌는 코스를 미리 보세요.", path: "/course" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <CoursePage />
    </Suspense>
  );
}
