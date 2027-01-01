/** The shop's contact details. The header, footer, mobile menu, contact page and its map all read them from here. */
const phone = "032 714 2982";

export const contact = {
  address: "42/1, Tân Thới Nhất 13, Đông Hưng Thuận, TP. Hồ Chí Minh",
  phone,
  phoneHref: `tel:${phone.replaceAll(" ", "")}`,
  email: "hotrovelore@gmail.com",
  hours: "Thứ Hai - Chủ Nhật, 9:00 - 18:00",
};

export const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(contact.address)}&hl=vi&output=embed`;
