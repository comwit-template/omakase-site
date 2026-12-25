import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import LocationPage from "@/services/app/page/location";

export const metadata = buildMetadata({ title: "오시는 길", description: "주소와 지하철, 차로 오시는 길을 확인하세요.", path: "/location" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <LocationPage />
    </Suspense>
  );
}
