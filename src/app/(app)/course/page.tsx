import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import CoursePage from "@/services/app/page/course";

export const metadata = buildMetadata({ title: "코스", description: "코스 순서와 가격, 피해야 할 재료별 대체 메뉴를 확인할 수 있습니다.", path: "/course" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <CoursePage />
    </Suspense>
  );
}
