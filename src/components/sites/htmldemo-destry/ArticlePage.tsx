import { getNews } from "@/lib/destry/news-store";
import { readSite } from "@/lib/destry/site-store";
import type { Article } from "@/types/destry";
import { ArticleBody, headingsOf } from "./ArticleBody";
import { articleDate, articleHref, topicHref } from "./blog";
import { BlogSidebar } from "./BlogSidebar";
import { Comments } from "./Comments";
import { FaIcon } from "./icons";
import { NewsImage } from "./NewsImage";
import { reveal } from "./reveal-props";
import { ShareLinks } from "./ShareLinks";
import { SiteLink } from "./SiteLink";

/** The photo and the text do not slide in like the rest of the site: search engines measure how soon they appear. */
export async function ArticlePage({ article }: { article: Article }) {
  const { articles, topicOf } = await getNews();
  const { name } = await readSite();
  const { title, cover, body, faq, publishedAt, updatedAt } = article;
  const i = articles.findIndex(({ id }) => id === article.id);
  const [newer, older] = i < 0 ? [] : [articles[i - 1], articles[i + 1]] as (Article | undefined)[];
  const topic = topicOf(article);
  const published = articleDate(publishedAt);
  const updated = articleDate(updatedAt);
  const contents = [...headingsOf(body).values()].filter(({ level, text }) => level === 2 && text);
  return (
    <section className="section section-margin">
      <div className="container blog-columns">
        <div className="blog-main">
          <article className="blog-details">
            {cover && <div className="image"><NewsImage photo={cover} sizes="(min-width: 992px) 870px, 100vw" first /></div>}
            <h1 className="title">{title}</h1>
            <div className="meta-list">
              {topic && <span className="meta-item"><SiteLink href={topicHref(topic.id)}>{topic.label}</SiteLink></span>}
              <span className="meta-item">{article.author ?? name}</span>
              <time className="meta-item" dateTime={publishedAt}>{published}</time>
              {Date.parse(updatedAt) > Date.parse(publishedAt) && updated !== published && <span className="meta-item">Cập nhật <time dateTime={updatedAt}>{updated}</time></span>}
            </div>
            {contents.length > 2 && (
              <details className="article-contents" open>
                <summary>Trong bài này</summary>
                <ol>{contents.map(({ id, text }) => <li key={id}><a href={`#${id}`}>{text}</a></li>)}</ol>
              </details>
            )}
            <div className="desc">
              <ArticleBody body={body} />
              {faq.length > 0 && (
                <>
                  <h2 id="cau-hoi-thuong-gap" className="section-heading">Câu hỏi thường gặp</h2>
                  {faq.map(({ question, answer }) => (
                    <div key={question} className="article-question">
                      <h3>{question}</h3>
                      {answer.split("\n").filter(Boolean).map((line, n) => <p key={n}>{line}</p>)}
                    </div>
                  ))}
                </>
              )}
            </div>
            <div className="article-footer" {...reveal("up", 300)}>
              <nav className="share-article" aria-label="Bài viết khác">
                <span>{older && <SiteLink href={articleHref(older)} title={older.title}><FaIcon name="long-arrow-left" /> Bài cũ hơn</SiteLink>}</span>
                <h2 className="share-title">Chia sẻ bài viết</h2>
                <span>{newer && <SiteLink href={articleHref(newer)} title={newer.title}>Bài mới hơn <FaIcon name="long-arrow-right" /></SiteLink>}</span>
              </nav>
              <ShareLinks />
            </div>
          </article>
          <Comments />
        </div>
        <BlogSidebar article={article} />
      </div>
    </section>
  );
}
