import { Fragment, type ReactNode } from "react";
import { textOf } from "@/lib/destry/article-body";
import { getCatalog } from "@/lib/destry/catalog-store";
import type { BodyNode, NewsPhoto, Product } from "@/types/destry";
import { productHref, slugify } from "./catalog";
import { NewsImage } from "./NewsImage";
import { BuyNow, Price, ProductThumb, Sold } from "./ProductParts";
import { SiteLink } from "./SiteLink";

/** Headings with the ids the table of contents links to. */
export function headingsOf(body: BodyNode) {
  const used = new Map<string, number>();
  return new Map(
    (body.content ?? []).filter(({ type }) => type === "heading").map((node) => {
      const text = textOf(node).trim();
      const base = slugify(text) || "muc";
      const count = (used.get(base) ?? 0) + 1;
      used.set(base, count);
      return [node, { id: count > 1 ? `${base}-${count}` : base, text, level: Number(node.attrs?.level) }];
    }),
  );
}

function Text({ node: { text, marks = [] } }: { node: BodyNode }) {
  return marks.reduceRight<ReactNode>((inner, mark) => {
    if (mark.type === "bold") return <strong>{inner}</strong>;
    if (mark.type === "italic") return <em>{inner}</em>;
    if (mark.type === "underline") return <u>{inner}</u>;
    if (mark.type !== "link") return <s>{inner}</s>;
    const { href, nofollow } = mark.attrs;
    if (!/^https?:/.test(href)) return <SiteLink href={href}>{inner}</SiteLink>;
    return <a href={href} target="_blank" rel={nofollow ? "noopener nofollow sponsored" : "noopener"}>{inner}</a>;
  }, text);
}

function ProductBox({ product }: { product?: Product }) {
  if (!product) return null;
  return (
    <aside className="article-product" aria-label={product.name}>
      <div className="thumb"><ProductThumb product={product} size="small-product" /></div>
      <div className="content">
        <p className="title"><SiteLink href={productHref(product)}>{product.name}</SiteLink></p>
        <Price price={product.price} oldPrice={product.oldPrice} />
        <Sold product={product} />
      </div>
      <BuyNow product={product} place="article" />
    </aside>
  );
}

export async function ArticleBody({ body }: { body: BodyNode }) {
  const { findProductById } = await getCatalog();
  const headings = headingsOf(body);

  const inside = (node: BodyNode) => node.content?.map((child, i) => <Fragment key={i}>{render(child)}</Fragment>);
  /** The editor puts every list item and table cell in a paragraph; a single one is not needed on the page. */
  const plain = (node: BodyNode) => (node.content?.length === 1 && node.content[0].type === "paragraph" ? inside(node.content[0]) : inside(node));
  const span = ({ attrs }: BodyNode) => ({ colSpan: Number(attrs?.colspan) || 1, rowSpan: Number(attrs?.rowspan) || 1 });

  function render(node: BodyNode): ReactNode {
    switch (node.type) {
      case "text": return <Text node={node} />;
      case "hardBreak": return <br />;
      case "paragraph": return node.content && <p>{inside(node)}</p>;
      case "heading": {
        const Tag = node.attrs?.level === 3 ? "h3" : "h2";
        return node.content && <Tag id={headings.get(node)?.id} className="section-heading">{inside(node)}</Tag>;
      }
      case "bulletList": return <ul className="article-list">{inside(node)}</ul>;
      case "orderedList": return <ol className="article-list" start={Number(node.attrs?.start) || undefined}>{inside(node)}</ol>;
      case "listItem": return <li>{plain(node)}</li>;
      case "blockquote": return <blockquote>{plain(node)}</blockquote>;
      case "horizontalRule": return <hr />;
      case "photo": {
        const photo = node.attrs as unknown as NewsPhoto;
        return (
          <figure className="article-photo">
            <NewsImage photo={photo} sizes="(min-width: 992px) 870px, 100vw" />
            {photo.caption && <figcaption>{photo.caption}</figcaption>}
          </figure>
        );
      }
      case "product": return <ProductBox product={findProductById(Number(node.attrs?.id))} />;
      case "table": return <div className="article-table"><table><tbody>{inside(node)}</tbody></table></div>;
      case "tableRow": return <tr>{inside(node)}</tr>;
      case "tableHeader": return <th {...span(node)}>{plain(node)}</th>;
      case "tableCell": return <td {...span(node)}>{plain(node)}</td>;
      default: return null;
    }
  }
  return <>{inside(body)}</>;
}
