import { notFound } from "next/navigation";
import { ArticlePage } from "@/components/sites/htmldemo-destry/ArticlePage";
import { Breadcrumb } from "@/components/sites/htmldemo-destry/Breadcrumb";
import { DestryShell } from "@/components/sites/htmldemo-destry/DestryShell";
import { readNews } from "@/lib/destry/news-store";
import { requireAdmin } from "@/lib/destry/session";

interface Props {
  params: Promise<{ id: string }>;
}

/** An article as visitors will see it, before it is public. */
export default async function PreviewRoute({ params }: Props) {
  await requireAdmin();
  const { id } = await params;
  const article = (await readNews()).articles.find((other) => String(other.id) === id);
  if (!article) notFound();
  return (
    <>
      <p className="sticky top-0 z-[1000] bg-[#1b1c1f] px-4 py-2 text-center text-sm text-white">Bản xem thử, chỉ bạn thấy. Đây là lần lưu gần nhất.</p>
      <DestryShell>
        <Breadcrumb title="Tin tức" current="Bài viết" plain trail={[{ label: "Tin tức", href: "/blog" }]} />
        <ArticlePage article={article} />
      </DestryShell>
    </>
  );
}
