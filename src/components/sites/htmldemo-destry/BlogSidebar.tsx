import Form from "next/form";
import type { Article } from "@/types/destry";
import { getCatalog } from "@/lib/destry/catalog-store";
import { getNews } from "@/lib/destry/news-store";
import { AccordionItem } from "./MobileMenu";
import { topicHref } from "./blog";
import { productHref } from "./catalog";
import { page } from "./data";
import { FaIcon } from "./icons";
import { Price, ProductThumb, Sold } from "./ProductParts";
import { reveal } from "./reveal-props";
import { SiteLink } from "./SiteLink";

/** The source also has a colour filter and tags; no product has a colour, and the topics do the tags' job. */
export async function BlogSidebar({ article }: { article: Article }) {
  const { categoryMenu, findProductById } = await getCatalog();
  const { topics } = await getNews();
  const products = article.products.map(findProductById).filter((product) => product !== undefined);
  return (
    <aside className="blog-sidebar" {...reveal("up", 200)}>
      <div className="sidebar-widget">
        <h3 className="sidebar-title">Tìm bài viết</h3>
        <Form action={page("blog")} className="search-box" role="search">
          <input type="search" name="tim" required aria-label="Tìm bài viết" placeholder="Nhập từ khóa..." />
          <button type="submit" className="btn-dark btn-hover-primary" aria-label="Tìm"><FaIcon name="search" /></button>
        </Form>
      </div>
      <div className="sidebar-widget">
        <h3 className="sidebar-title">Chủ đề</h3>
        <ul className="sidebar-list">
          <li><SiteLink href={page("blog")}>Tất cả bài viết</SiteLink></li>
          {topics.map(({ id, label, count }) => (
            <li key={id}><SiteLink href={topicHref(id)} className={id === article.topic ? "active" : ""}>{label} ({count})</SiteLink></li>
          ))}
        </ul>
      </div>
      <nav className="sidebar-widget" aria-labelledby="sidebar-categories">
        <h3 className="sidebar-title" id="sidebar-categories">Danh mục sản phẩm</h3>
        <ul className="category-menu">
          {categoryMenu.map(({ label, href = page("shop-grid"), links }) => (
            <AccordionItem key={label} label={label}>
              {[{ label: "Xem tất cả", href }, ...links].map((link) => <li key={link.href}><SiteLink href={link.href}>{link.label}</SiteLink></li>)}
            </AccordionItem>
          ))}
        </ul>
      </nav>
      {products.length > 0 && <div className="sidebar-widget">
        <h3 className="sidebar-title">Sản phẩm trong bài</h3>
        {products.map((product) => (
          <div key={product.id} className="single-product-list product-hover">
            <div className="thumb"><ProductThumb product={product} size="small-product" /></div>
            <div className="content">
              <h5 className="title"><SiteLink href={productHref(product)}>{product.name}</SiteLink></h5>
              <Price price={product.price} oldPrice={product.oldPrice} />
              <Sold product={product} />
            </div>
          </div>
        ))}
      </div>}
    </aside>
  );
}
