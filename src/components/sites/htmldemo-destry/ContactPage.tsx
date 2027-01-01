import type { ReactNode } from "react";
import { contact, mapSrc } from "./contact";
import { ContactForm } from "./ContactForm";
import { FaIcon } from "./icons";
import { reveal } from "./reveal-props";

function Title({ children }: { children: ReactNode }) {
  return <div className="contact-title" {...reveal("up", 300)}><h2 className="title">{children}</h2></div>;
}

const DETAILS = [
  { icon: "map-marker", title: "Địa chỉ", content: contact.address },
  { icon: "mobile", title: "Gọi cho cửa hàng", content: <><a href={contact.phoneHref}>{contact.phone}</a><br />{contact.hours}</> },
  { icon: "envelope-o", title: "Hỗ trợ qua email", content: <a href={`mailto:${contact.email}`}>{contact.email}</a> },
] as const;

export function ContactPage() {
  return (
    <>
      <section className="section-margin">
        <div className="container contact-columns">
          <div>
            <Title>Gửi lời nhắn</Title>
            <ContactForm />
          </div>
          <div>
            <Title>Thông tin liên hệ</Title>
            <div className="contact-details">
              {DETAILS.map(({ icon, title, content }, i) => (
                <div key={title} className="single-contact-info" {...reveal("up", 300 + i * 100)}>
                  <FaIcon name={icon} />
                  <div>
                    <h3 className="title">{title}</h3>
                    <p>{content}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      <div {...reveal("up", 300)}>
        <iframe className="contact-map" src={mapSrc} title={`Bản đồ: ${contact.address}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
      </div>
    </>
  );
}
