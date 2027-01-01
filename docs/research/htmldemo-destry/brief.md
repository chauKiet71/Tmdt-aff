# Destry storefront

| Source | Local route | Files |
| --- | --- | --- |
| [index.html](https://htmldemo.net/destry/destry/index.html) | `/` | `src/app/(destry)/page.tsx` |
| [shop-grid.html](https://htmldemo.net/destry/destry/shop-grid.html) | `/shop-grid` | `ShopGrid.tsx` |
| [single-product.html](https://htmldemo.net/destry/destry/single-product.html) | `/single-product` (sample), `/single-product/<slug>` | `ProductPage.tsx` |
| [wishlist.html](https://htmldemo.net/destry/destry/wishlist.html) | `/wishlist` | `WishlistPage.tsx` |
| [blog.html](https://htmldemo.net/destry/destry/blog.html) | `/blog` | `BlogList.tsx` |
| [blog-details-sidebar.html](https://htmldemo.net/destry/destry/blog-details-sidebar.html) | `/blog/<slug>` | `ArticlePage.tsx`, `BlogSidebar.tsx` |
| [contact.html](https://htmldemo.net/destry/destry/contact.html) | `/contact` | `ContactPage.tsx`, `ContactForm.tsx` |

Components are in `src/components/sites/htmldemo-destry/`. The header, footer, quick view and wishlist state live in `src/app/(destry)/layout.tsx`.

All other source pages are out of scope. Their links go through `page()` in `data.ts` and open the original site.
Asset mapping: [assets.md](assets.md). Captured markup: `source*.html`. Screenshots: `docs/design-references/htmldemo-destry/` (`src-*` source, `loc-*` local).

## Home page sections, in order

Top bar, header, hero slider, category banners, features, product tabs, summer banner, daily deals, offer banners, product lists, footer (the brand logos were removed at the owner's request; `BrandLogos.tsx` is kept but unused), back-to-top button, quick view.

## Layout and type

- Container: 540 / 720 / 960 / 1200px from 576 / 768 / 992 / 1200px, 15px side padding, 30px gutters.
- Section spacing: 60px below 768px, 80px from 768px, 100px from 992px.
- Hero height: 300 / 400 / 600 / 700 / 750px from 0 / 480 / 768 / 992 / 1600px.
- Montserrat for headings, menus and buttons; Be Vietnam Pro for body text (the source uses Poppins, which has no Vietnamese letters). Icons: Pe-icon-7-stroke and Font Awesome 4.7.
- Colours: red `#ff4545`, ink `#212121`, headings `#2e2e2e`, body `#666`.

## Behaviour

| Trigger | Result |
| --- | --- |
| Scroll past 350px | Header becomes fixed and slides down |
| Scroll up, below 200px | Back-to-top button appears |
| Element reaches the viewport | Slides in 100px over 1.5s, once, with a stagger delay |
| Hover on a product | Zoom, plus wishlist and quick view buttons (the source's compare button was removed at the owner's request) |
| Carousels | All loop. Products 1/2/3/4 per view (575/992/1200px), deals 1/2 (768px), lists 1, brands 2/3/4/5 |
| "Giảm giá" tab | Shows the "Hàng mới về" panel, as in the source |
| Countdown | Ends 2023-12-24, so it reads 00 everywhere. Change `endsAt` in `data.ts` |

## Deliberate differences

- There is no cart or checkout. Both pages, the cart drawer and the header's cart and account buttons were removed at the owner's request, because "Mua ngay" opens the product on TikTok Shop. Their old screenshots (`*-cart-*`, `*-checkout-*`) are kept.
- Language and currency menus change their label only.
- The newsletter form sends nothing. The source posts to the theme author's Mailchimp list.
- Search has no results page, as in the source.

## Purchase flow

The shop's pages run in the browser; only the admin saves anything on the server.

- `data/catalog.json` holds the categories, their groups and the products; `catalog.ts` makes the addresses and listings from them. The layout reads the file and hands it to the client components through `CatalogProvider`; server components call `getCatalog()`. The source links every card to one sample product.
- `wishlist.ts` saves product ids in `localStorage` under `destry-wishlist-tiktok-100-v1`. `persisted.ts` does the storing.

Differences from the source:

- The shop lists the 100 products that exist, not "39 results", and has a category filter (`?danh-muc=`, a category or group id). Page size, sorting and paging work. Both size selects show the real size (12); the source's top one says 24.
- The product page and the quick view have no quantity, size or share buttons. "Mua ngay" replaces "Add to cart" there, on every product card and in the wishlist, and opens the product on TikTok Shop in a new tab; its address (`buyUrl`) uses the id from the KaloData link.
- The product gallery, its thumbnail strip, the enlarged view and the quick view carousel work as in the source. Product 63 has a single photo, so it gets no strip and no arrows.
- The wishlist is real: the hearts and "Thêm vào yêu thích" add or remove a product, while the source shows four fixed rows and only links to the page. Long names wrap so "Xóa" stays in view on desktop. "Còn hàng" is sample text on every row, as in the source; there is no stock data. The empty state is an addition.
- Login, account creation and reviews have no backend. A review stays on the page until it is left.

## Admin

An addition; the source has none. `/admin` is laid out like a CRM: a sidebar with an overview, the products and the two levels of categories. There are no customers or orders in it, because buying happens on TikTok Shop.

- The product list (`ProductTable.tsx`) is edited in place: `quick-edit.tsx` saves one cell at a time through `changeField`, which applies the same rules as the full form. Below 1024 px the rows open the side panel instead. Ticked rows are changed together through `changeProducts` (group, discount, hide, show, delete), and only those the current filter shows.
- A bulk discount is worked out from the original price, or from the current price where there is none, and rounded to 100 đồng. "Bỏ giảm giá" puts the original price back. The product form works the same way: typing "Giảm giá (%)" fills in the price, and typing a price fills in the percentage. Only the prices are stored.
- The full form is a panel on the right, opened by the address (`?sp=<id>`, or `?sp=moi` for a new product). The filters are in the address too (`views.ts`, `?xem=`).
- `hidden` products stay in the admin only. `readShop()` leaves them out, so shop code must never use `readCatalog()`.
- One password, `ADMIN_PASSWORD` in `.env.local` (see `.env.example`), which Git ignores. A session lasts 7 days; changing the password ends all of them. Ten wrong passwords within 10 minutes stop all logins until the 10 minutes are over. In production the session cookie needs https.
- Changes go to `data/catalog.json` and uploaded photos to `data/photos/`, or to the folder in `DATA_DIR`. Every save refreshes all pages of the shop, without a new build. Pages also refresh by themselves after a minute, so an edit by hand or a restored backup shows up too.
- The server must be able to keep files. That rules out Vercel and similar hosts, where saving fails. The owner chose a VPS: `deploy/` has the Docker setup, its script and a guide in Vietnamese. The Docker image itself has not been built yet; the server it runs, an update with newer data and the script were tested.
- Uploads become 800, 540 and 200 px WebP squares, with white bars where the photo is not square, and are served by `/product-photos/`. Photos no product uses are deleted a day after their upload, at the next save.
- A product keeps its id and address when it is renamed; ids of deleted products are not used again. Deleting a group or category with products asks where to move them.
- The home page's sections still name their products by id in `home-picks.ts`; best sellers replace deleted ones. The three category banners there belong to `beauty`, `bags` and `clothing`, and go when their category does.
- The shop orders products by "Đã bán", so new ones with 0 come last.

### Articles and SEO in the admin

- `/admin/news` lists the articles, `/admin/news/edit` writes one (`?bai=<id>`; without it a new one) and `/admin/seo` shows what to improve, the keyword of each article and the site's details for Google (`data/site.json`).
- The text editor is Tiptap. It stores a tree, not HTML: `cleanBody()` keeps only the listed parts on every save and `ArticleBody.tsx` builds the page from them, so pasted code cannot reach the shop. A new kind of part has to be added in `extensions.ts`, `article-body.ts` and `ArticleBody.tsx`.
- Tiptap's attributes are objects without a prototype, which React silently drops on the way to a server action. `BodyEditor.tsx` sends copies; without them links, photos and heading levels are lost.
- `seo.ts` scores an article in the editor and in the lists. Its limits are common practice, not rules from Google. Lines of an outline that are still marked with ✎ earn no points and stop an article from being published.
- Unsaved text is kept in the browser (`localStorage`, `destry-news-<id>`) and offered again when the article is opened.
- Technical SEO: titles, descriptions, canonical addresses and share previews in `page-meta.ts`, JSON-LD for articles, questions, products and breadcrumbs, `/sitemap.xml` and `/robots.txt`. They all need the shop's address, from the SEO page or else `SITE_URL`; until then they say `http://localhost:3000`.

## News pages

- The articles and topics are in `data/news.json`, written on the admin's "Tin tức" pages. Shop code reads them through `getNews()`, which leaves out drafts and articles with a date in the future; those appear by themselves within a minute of their time.
- The nine articles are sample texts written for this site, with sample dates (05/12 - 30/12/2026). The owner has to read them before publishing.
- A topic has its own page, `/blog/chu-de/<id>`, once it has an article. The sidebar's search (`?tim=`, with or without Vietnamese accents) filters the list. Paging appears above nine articles.
- An article that was public keeps its old addresses in `oldSlugs`; they redirect to the new one.
- Not copied from the source: its made-up comments, the colour filter, the tags, the author name and the menu links to other blog layouts. "Products in this article" replaces the fixed product list.
- The share buttons open Facebook, Twitter and Linkedin. The source's buttons lead nowhere.
- Comments have no backend. A comment stays on the page until it is left.
- Most article photos are the sellers' product photos (see Products about permission); `mua-online-*` are the theme's own.

## Contact page

- `contact.ts` holds the shop's address, phone, email and opening hours, all still sample values. The header, footer, mobile menu, contact page and map read them from there; the source shows different sample numbers in each place.
- The map searches Google Maps for that address, so it follows a change of address. The sample address does not exist, so it shows California. The source embeds a fixed place in New York.
- The form checks its fields but sends nothing, and says so. The source posts to a PHP mail script. The message is required here; the source accepts an empty one.
- Opening hours replace the source's fax number, and there is one email address instead of two.

## Vietnamese version

The interface is in Vietnamese; the comparison screenshots were taken before the translation.

- Brand names, the shop name and the sample address keep their original wording. Prices are still in dollars.
- The source's lorem ipsum texts became Vietnamese sample texts in `product-copy.ts`. The delivery policy says it is a sample and has to be replaced.
- Product addresses follow the Vietnamese names, such as `/single-product/kem-duong-trang-da-lumi-white`.
- `big-banner-blank.webp` is `big-banner.webp` with its printed English text painted over; the text is now HTML.
- `ValidationMessages.tsx` supplies the form errors, which browsers otherwise show in their own language.
- The language menu only changes its label; there is no second language.

## Products

The theme's sample products were replaced by the 100 best sellers of a KaloData report on TikTok Shop Vietnam (30/11 - 29/12/2026).

- `tiktok-top-100.csv` lists every product with its full TikTok Shop title and KaloData link. The links need a KaloData login.
- Names were shortened by hand and promotions in them (gifts, discounts) dropped, because the shop does not apply them. Prices are the report's average selling prices.
- Photos are the sellers' own listing photos, taken from KaloData on 30/12/2026: 723 in all, 3 to 9 per product, except product 58 (2) and 63 (1), whose sellers published no more usable ones. Discount and voucher photos, certificates, thank-you cards and photos of other products were left out; the voucher part of the photos of 39 and 51 and the logo strip of 63 were cropped off. Permission to use them has not been obtained.
- The main photo is `<id>.webp` in the three `products/` folders (`large-size` 800, `medium-size` 540, `small-product` 200px). The others are `<id>-2.webp`, `<id>-3.webp`... in `large-size` and `small-product` only. Each product lists its photo names in `photos`, the main one first. Photos added in the admin are elsewhere; see Admin.
- Old prices (`oldPrice`) are the list prices on the TikTok Shop pages, read on 31/12/2026 for products 1 to 21; TikTok then asked for a human check, so the other 79 have none. Where the variants differ, the lowest list price was taken, so the discount is not overstated. Products 10 and 17 sell at or above it and are not on sale. The "Sale %" badge is worked out from `price` and `oldPrice`; to put another product on sale, fill in "Giá gốc" in the admin.
- The report has no ratings, colours or sizes. Cards show the TikTok Shop sales instead of stars, without naming the source at the owner's request; only clothing has a size chart, as a sample.
- The "Danh mục" menu replaces the source's "Shop" mega menu of layout demos, at the owner's request. It lists every category and group that has products. Categories are managed in the admin. The report has only the seven top categories; the groups below them were made by hand from the product names.
