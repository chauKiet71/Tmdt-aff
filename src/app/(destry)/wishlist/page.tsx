import { Breadcrumb } from "@/components/sites/htmldemo-destry/Breadcrumb";
import { WishlistPage } from "@/components/sites/htmldemo-destry/WishlistPage";
import { pageMeta } from "@/lib/destry/page-meta";

export const generateMetadata = () => pageMeta({ title: "Sản phẩm yêu thích", path: "/wishlist", noindex: true });

export default function WishlistRoute() {
  return (
    <>
      <Breadcrumb title="Sản phẩm yêu thích" />
      <section className="section section-margin">
        <div className="container"><WishlistPage /></div>
      </section>
    </>
  );
}
