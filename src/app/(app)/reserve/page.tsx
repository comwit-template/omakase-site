import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Reserve from "@/services/app/page/reserve";

export const metadata = buildMetadata({ title: "자리 예약", description: "날짜와 부를 고르고 카운터에서 앉을 자리를 직접 누르세요. 못 먹는 재료도 자리마다 알릴 수 있어요.", path: "/reserve" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Reserve />
    </Suspense>
  );
}
