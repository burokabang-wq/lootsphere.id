// Payment method logos from CDN
export const PAYMENT_LOGOS = {
  QRIS: "https://files.manuscdn.com/user_upload_by_module/session_file/310519663330970657/kcaSPQGMcoYLbAGc.png",
  BCAVA: "https://files.manuscdn.com/user_upload_by_module/session_file/310519663330970657/zUHpzMaZHrWOQiIU.png",
  BRIVA: "https://files.manuscdn.com/user_upload_by_module/session_file/310519663330970657/VvWIEpgqplxsSLtH.png",
  BNIVA: "https://files.manuscdn.com/user_upload_by_module/session_file/310519663330970657/UuxQBEFwolnWfjSK.webp",
  MANDIRIVA: "https://files.manuscdn.com/user_upload_by_module/session_file/310519663330970657/zdRHHNVXhzyOiDar.png",
  PERMATAVA: "https://files.manuscdn.com/user_upload_by_module/session_file/310519663330970657/TqmPzPhCAtleIhOa.jpeg",
  OVO: "https://files.manuscdn.com/user_upload_by_module/session_file/310519663330970657/cLVnBgCFBFtvYOmP.png",
  DANA: "https://files.manuscdn.com/user_upload_by_module/session_file/310519663330970657/KqQpLklukMMLfIqP.jpg",
  GOPAY: "https://files.manuscdn.com/user_upload_by_module/session_file/310519663330970657/WtycaOGencVTCBfN.png",
  SHOPEEPAY: "https://files.manuscdn.com/user_upload_by_module/session_file/310519663330970657/BLHFodmRWFrNBAgw.png",
  ALFAMART: "https://files.manuscdn.com/user_upload_by_module/session_file/310519663330970657/OwIfZdRSUvEBwdyi.jpg",
  INDOMARET: "https://files.manuscdn.com/user_upload_by_module/session_file/310519663330970657/joiCficuoxkFUTlz.png",
} as const;

export type PaymentMethod = keyof typeof PAYMENT_LOGOS;
