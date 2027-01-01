import type { ReactNode } from "react";
import { readShop } from "@/lib/destry/catalog-store";
import { getNews } from "@/lib/destry/news-store";
import { newsMenu } from "./blog";
import { CatalogProvider } from "./CatalogProvider";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { QuickView } from "./QuickView";
import { RevealController } from "./reveal";
import { ScrollTop } from "./ScrollTop";
import { StoreProvider } from "./store";
import { ValidationMessages } from "./ValidationMessages";
import "./destry.css";
import "./shop.css";
import "./blog.css";
import "./contact.css";

/** What every page of the shop has around it. The admin uses it to preview articles. */
export async function DestryShell({ children }: { children: ReactNode }) {
  const [shop, { topics }] = await Promise.all([readShop(), getNews()]);
  return (
    <div className="destry">
      <CatalogProvider data={shop} newsMenu={newsMenu(topics)}>
        <StoreProvider>
          <Header />
          <main>{children}</main>
          <Footer />
          <ScrollTop />
          <QuickView />
        </StoreProvider>
      </CatalogProvider>
      <RevealController />
      <ValidationMessages />
    </div>
  );
}
