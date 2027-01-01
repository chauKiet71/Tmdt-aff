/** The shop's contact details, still sample values. The header, footer, mobile menu, contact page and its map all read them from here. */
const phone = "0123 456 789";

export const contact = {
  address: "123 Main Street, Anytown, CA 12345 - Hoa Kỳ",
  phone,
  phoneHref: `tel:${phone.replaceAll(" ", "")}`,
  email: "info@example.com",
  hours: "Thứ Hai - Chủ Nhật, 9:00 - 18:00",
};

export const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(contact.address)}&hl=vi&output=embed`;
