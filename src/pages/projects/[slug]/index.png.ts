import type { APIRoute } from "astro";
import { getVisibleProjects } from "@/utils/content/projects";
import { renderOgImage } from "@/utils/og/renderOg";
import { usesCoverOgImage } from "@/utils/content/cover";
import config from "@/config";
import { useTranslations } from "@/i18n";
import { routeLocale, splitLocale } from "@/i18n/locales";

export async function getStaticPaths({
  routePattern,
}: {
  routePattern: string;
}) {
  if (!config.features.dynamicOgImage) {
    return [];
  }

  const locale = routeLocale(routePattern);
  const projects = await getVisibleProjects(locale);
  // A project whose cover is its og:image needs no card.
  return projects
    .filter(project => !usesCoverOgImage(project.data))
    .map(project => ({
      params: { slug: splitLocale(project.id).path },
      props: { project, locale },
    }));
}

export const GET: APIRoute = ({ props }) => {
  if (!config.features.dynamicOgImage) {
    return new Response(null, { status: 404, statusText: "Not found" });
  }

  const t = useTranslations(props.locale);

  // A project has no single date, so the image shows none.
  return renderOgImage({
    typeLabel: t.content.typeProject,
    title: props.project.data.title,
  });
};
