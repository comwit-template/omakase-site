import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import GuidePage from "@/services/app/page/guide";

export const metadata = buildMetadata({ title: "이용 안내", description: "식사 시간, 예약금과 취소 기준, 날것과 알레르기 안내를 확인하세요.", path: "/guide" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <GuidePage />
    </Suspense>
  );
}
