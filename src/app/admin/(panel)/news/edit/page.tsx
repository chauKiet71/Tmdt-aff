import { notFound } from "next/navigation";
import { ArticleEditorLoader } from "@/components/admin/news/ArticleEditorLoader";
import { editorData } from "@/lib/destry/editor-data";
import { readNews } from "@/lib/destry/news-store";
import { requireAdmin } from "@/lib/destry/session";

interface Props {
  searchParams: Promise<{ bai?: string }>;
}

/** Without a number in the address it starts a new article. */
export default async function EditArticleRoute({ searchParams }: Props) {
  await requireAdmin();
  const { bai } = await searchParams;
  const article = bai === undefined ? undefined : (await readNews()).articles.find(({ id }) => String(id) === bai);
  if (bai !== undefined && !article) notFound();
  return <ArticleEditorLoader article={article} {...await editorData()} />;
}
