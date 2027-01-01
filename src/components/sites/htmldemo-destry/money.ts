/** Prices are whole dong, written the Vietnamese way: 963.000đ. */
export const toPrice = (amount: number) => `${amount.toLocaleString("vi-VN")}đ`;
