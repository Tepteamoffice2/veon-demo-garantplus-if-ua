// Phone menu (native dialog) and the «Порахувати» stone that appears after the first screen.
const menu = document.querySelector<HTMLDialogElement>("#menu");
document.querySelector("[data-menu-open]")?.addEventListener("click", () => {
  menu?.showModal();
  document.documentElement.style.overflowY = "hidden";
});
menu?.addEventListener("close", () => { document.documentElement.style.overflowY = ""; });
menu?.addEventListener("click", (e) => {
  if ((e.target as Element).closest("a, [data-menu-close]")) menu.close();
});
matchMedia("(min-width: 900px)").addEventListener("change", (e) => { if (e.matches && menu?.open) menu.close(); });

// Hidden while the hero, the calculator or the contacts are on screen: they have their own orange stone.
const own = ["hero", "calculator", "contacts"].map((id) => document.getElementById(id)).filter((el) => el !== null);
const onScreen = new Set<Element>(own.slice(0, 1));
const io = new IntersectionObserver((entries) => {
  for (const e of entries) e.isIntersecting ? onScreen.add(e.target) : onScreen.delete(e.target);
  document.documentElement.classList.toggle("show-go", onScreen.size === 0);
}, { rootMargin: "-72px 0px 0px 0px" });
own.forEach((el) => io.observe(el));

// One-time reveal: the big photo in «Об’єкти».
const reveal = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add("is-visible"); reveal.unobserve(e.target); }
}, { threshold: 0.25 });
document.querySelectorAll("[data-reveal]").forEach((el) => reveal.observe(el));
