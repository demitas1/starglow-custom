import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import { getPostSlug } from "@/utils/getPostPaths";
import { postFilter } from "@/utils/postFilter";
import { renderOgImage } from "@/utils/og/renderOg";
import { resolveTimezone } from "@/utils/resolveTimezone";
import config from "@/config";
import { useTranslations } from "@/i18n";
import { routeLocale } from "@/i18n/locales";
import { listed } from "@/utils/content/locale";

dayjs.extend(utc);
dayjs.extend(timezone);

export async function getStaticPaths({
  routePattern,
}: {
  routePattern: string;
}) {
  if (!config.features.dynamicOgImage) {
    return [];
  }

  // The language's own posts and those standing in; a "missing" page uses
  // the site image.
  const locale = routeLocale(routePattern);
  const posts = listed(
    (await getCollection("posts")).filter(postFilter),
    locale
  )
    .map(page => page.entry)
    .filter(post => !post.data.ogImage);

  return posts.map(post => ({
    params: { slug: getPostSlug(post.id, post.filePath) },
    props: { post, locale },
  }));
}

export const GET: APIRoute = ({ props }) => {
  if (!config.features.dynamicOgImage) {
    return new Response(null, { status: 404, statusText: "Not found" });
  }

  const { post, locale } = props;
  const t = useTranslations(locale);
  const zone = resolveTimezone(post.data.timezone ?? config.site.timezone);

  return renderOgImage({
    typeLabel: t.content.typePost,
    title: post.data.title,
    date: dayjs(post.data.pubDatetime).tz(zone).format("D MMM, YYYY"),
  });
};
