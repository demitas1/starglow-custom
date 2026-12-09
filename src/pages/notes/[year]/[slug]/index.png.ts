import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { getNoteParts } from "@/utils/content/entryIds";
import { formatNoteDate, getNoteDate } from "@/utils/content/notes";
import { isVisible } from "@/utils/content/visibility";
import { renderOgImage } from "@/utils/og/renderOg";
import { usesCoverOgImage } from "@/utils/content/cover";
import config from "@/config";
import { useTranslations } from "@/i18n";
import { routeLocale } from "@/i18n/locales";
import { listed } from "@/utils/content/locale";

export async function getStaticPaths({
  routePattern,
}: {
  routePattern: string;
}) {
  if (!config.features.dynamicOgImage) {
    return [];
  }

  // A note whose cover is its og:image needs no card; nor does a "missing"
  // page, which uses the site image.
  const locale = routeLocale(routePattern);
  const notes = listed((await getCollection("notes")).filter(isVisible), locale)
    .map(page => page.entry)
    .filter(note => !usesCoverOgImage(note.data));
  return notes.map(note => ({
    params: getNoteParts(note.id),
    props: { note, locale },
  }));
}

export const GET: APIRoute = ({ props }) => {
  if (!config.features.dynamicOgImage) {
    return new Response(null, { status: 404, statusText: "Not found" });
  }

  const { note, locale } = props;
  const t = useTranslations(locale);
  const { date, year } = getNoteDate(note);

  return renderOgImage({
    typeLabel: t.content.typeNote,
    title: note.data.title,
    // The date the note page shows: the effective date, else the folder year.
    date: date ? formatNoteDate(date).text : year,
  });
};
