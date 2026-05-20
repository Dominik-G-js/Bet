import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const matches = await prisma.match.findMany({
    orderBy: { scheduledAt: "desc" },
    take: 200,
    select: { id: true, updatedAt: true }
  });

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, changeFrequency: "hourly", priority: 1 },
    { url: `${siteUrl}/leaderboard`, changeFrequency: "hourly", priority: 0.8 }
  ];

  const matchRoutes: MetadataRoute.Sitemap = matches.map((match) => ({
    url: `${siteUrl}/matches/${match.id}`,
    lastModified: match.updatedAt,
    changeFrequency: "daily",
    priority: 0.6
  }));

  return [...staticRoutes, ...matchRoutes];
}
