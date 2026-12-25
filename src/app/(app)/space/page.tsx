import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import SpacePage from "@/services/app/page/space";

export const metadata = buildMetadata({ title: "공간과 주방장", description: "삼나무 카운터 여덟 자리와 주방장의 손, 쓰는 재료를 보세요.", path: "/space" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <SpacePage />
    </Suspense>
  );
}
