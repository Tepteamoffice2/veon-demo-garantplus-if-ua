// Contacts and socials: only values confirmed in veon/client.json.
export const company = {
  name: "Гарант Плюс",
  legalName: "ТзОВ «ГарантПлюсБуд»",
  email: "garantplusifua@gmail.com",
  hours: "Пн–Пт\u00a09:00–18:00, Сб\u00a010:00–13:00",
  hoursShort: "Пн–Пт 9–18, Сб 10–13",
  street: "вул. Юліана Целевича, 4",
} as const;

interface Phone { tel: string; text: string; }
const phone = (tel: string): Phone => ({
  tel: `tel:${tel}`,
  text: tel.replace(/^(\+38)(\d{3})(\d{3})(\d{2})(\d{2})$/, "$1\u00a0$2\u00a0$3\u00a0$4\u00a0$5"),
});

export const phones = {
  office: phone("+380664276700"),
  office2: phone("+380673445188"),
  naberezhna: phone("+380992941811"),
  ivasiuka: phone("+380507873620"),
  services: phone("+380997504054"),
};

export const routeUrl =
  "https://www.google.com/maps/dir/?api=1&destination=" +
  encodeURIComponent("вулиця Юліана Целевича, 4, Івано-Франківськ, 76008");

export const socials = [
  { name: "Instagram", url: "https://www.instagram.com/garant_plus_bud_if/" },
  { name: "Facebook", url: "https://www.facebook.com/garantplus.if.ua/" },
  { name: "YouTube", url: "https://www.youtube.com/channel/UCnjkcgP_0oT7DhjV7tWvFfg" },
];

export const nav = [
  { href: "#calculator", text: "Розрахунок" },
  { href: "#paving", text: "Бруківка" },
  { href: "#services", text: "Послуги" },
  { href: "#objects", text: "Об’єкти" },
  { href: "#places", text: "Де купити" },
  { href: "#contacts", text: "Контакти" },
];

export const FUTURE_NOTE = "Розділ у розробці";
