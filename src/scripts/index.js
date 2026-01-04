// CSS imports
import "../styles/styles.css";
import App from "./app";
// import { syncFavorites } from "./utils/sync";

// window.addEventListener("online", () => {
//   syncFavorites();
// });

document.addEventListener("DOMContentLoaded", async () => {
  const app = new App({
    content: document.querySelector("#main-content"),
    drawerButton: document.querySelector("#drawer-button"),
    navigationDrawer: document.querySelector("#navigation-drawer"),
  });
  await app.renderPage();

  window.addEventListener("hashchange", async () => {
    await app.renderPage();
  });

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", async () => {
      await navigator.serviceWorker.register("/sw.js");
      console.log("Service Worker registered");
    });
  }

  if (!navigator.onLine) {
    document.querySelector("#storyList").innerHTML =
      "<p>Konten tidak tersedia saat offline</p>";
  }
});
