"use client";

import Image from "next/image";
import { useState, type FormEvent, type ReactNode } from "react";
import type { Product } from "@/types/destry";
import { useCatalog } from "./CatalogProvider";
import { asset } from "./data";
import { careNote, firstReview, shippingPoints, shippingPolicy, sizeChart } from "./product-copy";
import { Ratings } from "./ProductParts";

interface Review {
  author: string;
  date: string;
  rating: number;
  text: string;
}

const FIRST: Review = { author: "Quản trị viên", date: "19 tháng 1, 2023", rating: 5, text: firstReview };

function SingleReview({ review }: { review: Review }) {
  return (
    <div className="single-review">
      <div className="review_thumb">
        {review === FIRST && <Image src={asset("review/1")} alt="" width={80} height={80} unoptimized />}
      </div>
      <div className="review_details">
        <Ratings value={review.rating * 20} reviews={`(${review.rating === 5 && review === FIRST ? 1 : review.rating})`} />
        <div className="review-title-date">
          <h5 className="title">{review.author} - </h5><span>{review.date}</span>
        </div>
        <p>{review.text}</p>
      </div>
    </div>
  );
}

function Reviews() {
  const [reviews, setReviews] = useState([FIRST]);
  const [rating, setRating] = useState(5);
  const [sent, setSent] = useState(false);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const date = new Date().toLocaleDateString("vi-VN", { dateStyle: "long" });
    setReviews([...reviews, { author: String(data.get("name")), date, rating, text: String(data.get("comment")) }]);
    setSent(true);
    form.reset();
  };

  return (
    <div className="product_tab_content">
      {reviews.map((review, i) => <SingleReview key={i} review={review} />)}
      <div className="rating_wrap">
        <h5 className="rating-title">Viết đánh giá</h5>
        <p>Email của bạn sẽ không được hiển thị. Các ô bắt buộc được đánh dấu *</p>
        <h6 className="rating-sub-title">Đánh giá của bạn</h6>
        <div className="rating-input">
          <Ratings value={rating * 20} reviews={`(${rating})`} />
          <div className="rating-buttons">
            {[1, 2, 3, 4, 5].map((stars) => (
              <button key={stars} type="button" aria-label={`${stars} trên 5 sao`} aria-pressed={stars === rating} onClick={() => setRating(stars)} />
            ))}
          </div>
        </div>
      </div>
      <form className="comments-reply-area" onSubmit={submit}>
        <label>Họ tên *<input type="text" name="name" required autoComplete="name" /></label>
        <label>Email *<input type="email" name="email" required autoComplete="email" /></label>
        <label className="comment-form-comment">Nội dung<textarea name="comment" required /></label>
        <div className="comment-form-submit">
          <button type="submit" className="btn btn-dark btn-hover-primary">Gửi đánh giá</button>
        </div>
        <p className="form-status" role="status">{sent && "Bản demo: đánh giá của bạn chỉ hiện ở đây đến khi rời trang."}</p>
      </form>
    </div>
  );
}

const SHIPPING_POLICY = (
  <div className="shipping-policy">
    <h4 className="title-3">Chính sách giao hàng của cửa hàng</h4>
    <p className="desc-content">{shippingPolicy[0]}</p>
    <ul className="policy-list">{shippingPoints.map((point) => <li key={point}>{point}</li>)}</ul>
    {shippingPolicy.slice(1).map((text) => <p key={text} className="desc-content">{text}</p>)}
  </div>
);

const SIZE_CHART = (
  <div className="size-tab">
    <h4 className="title-3">Bảng kích cỡ</h4>
    <table>
      <tbody>
        {sizeChart.map(([region, ...sizes]) => (
          <tr key={region}><th scope="row">{region}</th>{sizes.map((size) => <td key={size}>{size}</td>)}</tr>
        ))}
      </tbody>
    </table>
  </div>
);

export function ProductInfoTabs({ product }: { product: Product }) {
  const { hasSizes, summaryOf } = useCatalog();
  const [active, setActive] = useState(0);
  const description = (product.description ?? summaryOf(product)).split("\n").filter(Boolean);
  const tabs: [string, ReactNode][] = [
    ["Mô tả", <div key="description" className="desc-content">{description.map((paragraph, i) => <p key={i}>{paragraph}</p>)}<p>{careNote}</p></div>],
    ["Đánh giá", <Reviews key="reviews" />],
    ["Chính sách giao hàng", SHIPPING_POLICY],
  ];
  if (hasSizes(product)) tabs.push(["Bảng kích cỡ", SIZE_CHART]);
  return (
    <div className="single-product-tab">
      <ul className="nav-tabs" role="tablist">
        {tabs.map(([label], i) => (
          <li key={label} role="presentation">
            <button type="button" role="tab" id={`info-tab-${i}`} aria-selected={i === active} aria-controls={`info-${i}`} className={`nav-link ${i === active ? "active" : ""}`} onClick={() => setActive(i)}>{label}</button>
          </li>
        ))}
      </ul>
      <div className="tab-content">
        {tabs.map(([, panel], i) => (
          <div key={i} id={`info-${i}`} role="tabpanel" aria-labelledby={`info-tab-${i}`} className="tab-pane" hidden={i !== active}>{panel}</div>
        ))}
      </div>
    </div>
  );
}
