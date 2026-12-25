import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { config } from "@/server/config";

const PAGES = ["/", "/course", "/space", "/guide", "/location", "/reserve"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const base = config.SITE_URL;
  if (!base) return [];
  return PAGES.map((path) => ({ url: new URL(path, base).href, changeFrequency: "weekly" }));
}
