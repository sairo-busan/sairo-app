/** 서버가 받는 https 주소인지 */
export const isLink = (s: string) => /^https:\/\/[^\s/?#]+\.[^\s/?#]+([/?#]\S*)?$/i.test(s);
