"use client";

import { useState, type FormEvent } from "react";
import { reveal } from "./reveal-props";

interface Comment {
  author: string;
  date: string;
  text: string;
}

/** There is no backend: a comment stays on the page until it is left. The source's five made-up comments were not copied. */
export function Comments() {
  const [comments, setComments] = useState<Comment[]>([]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const date = new Date().toLocaleDateString("vi-VN", { dateStyle: "long" });
    setComments([...comments, { author: String(data.get("name")), date, text: String(data.get("comment")) }]);
    form.reset();
  };

  return (
    <>
      <div className="comment-area-wrapper" {...reveal("up", 400)}>
        <h3 className="title">{comments.length > 0 ? `${comments.length} bình luận` : "Bình luận"}</h3>
        {comments.length === 0 && <p>Chưa có bình luận nào. Hãy là người đầu tiên.</p>}
        {comments.map(({ author, date, text }, i) => (
          <div key={i} className="single-comment">
            <p>{text}</p>
            <span className="author"><strong>{author}</strong> - {date}</span>
          </div>
        ))}
      </div>
      <div className="blog-comment-form" {...reveal("up", 400)}>
        <h3 className="title">Viết bình luận</h3>
        <form onSubmit={submit}>
          <textarea name="comment" rows={5} required aria-label="Nội dung" placeholder="Nội dung" />
          <input type="text" name="name" required autoComplete="name" aria-label="Họ tên" placeholder="Họ tên" />
          <input type="email" name="email" required autoComplete="email" aria-label="Email" placeholder="Email" />
          <button type="submit" className="btn btn-primary btn-hover-dark">Gửi bình luận</button>
          <p className="form-status" role="status">{comments.length > 0 && "Bản demo: bình luận của bạn chỉ hiện ở đây đến khi rời trang."}</p>
        </form>
      </div>
    </>
  );
}
