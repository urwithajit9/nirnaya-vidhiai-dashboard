// Set the theme before the first paint, so that a dark page does not flash white. next-themes takes over later.
// A file and not inline, because the security policy in _headers blocks inline scripts.
try {
  const saved = localStorage.getItem("nirnayo-theme");
  const dark = saved === "dark" || (saved !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
} catch {}
