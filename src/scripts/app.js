import routes from "./routes/routes";
import { getActiveRoute } from "./routes/url-parser";
import { initPushToggle } from "./utils/push-helper";

class App {
  #content = null;
  #drawerButton = null;
  #navigationDrawer = null;

  constructor({ navigationDrawer, drawerButton, content }) {
    this.#content = content;
    this.#drawerButton = drawerButton;
    this.#navigationDrawer = navigationDrawer;

    this.#setupDrawer();
    this.#updateLogoutButton();
  }

  #setupDrawer() {
    this.#drawerButton.addEventListener("click", () => {
      this.#navigationDrawer.classList.toggle("open");
    });

    document.body.addEventListener("click", (event) => {
      if (
        !this.#navigationDrawer.contains(event.target) &&
        !this.#drawerButton.contains(event.target)
      ) {
        this.#navigationDrawer.classList.remove("open");
      }

      this.#navigationDrawer.querySelectorAll("a").forEach((link) => {
        if (link.contains(event.target)) {
          this.#navigationDrawer.classList.remove("open");
        }
      });
    });
  }

  #updateLogoutButton() {
    const logoutBtn = document.querySelector("#logoutButton");
    if (!logoutBtn) return;

    const isLogin = localStorage.getItem("isLogin") === "true";

    logoutBtn.classList.toggle("hidden", !isLogin);

    logoutBtn.onclick = () => {
      localStorage.removeItem("isLogin");
      window.location.hash = "/login";
    };
  }

  async renderPage() {
    let url = getActiveRoute();
    const isLogin = localStorage.getItem("isLogin") === "true";

    if (!isLogin && (url === "/" || url === "/about")) {
      window.location.hash = "/login";
      return;
    }

    if (isLogin && (url === "/login" || url === "/register")) {
      window.location.hash = "/";
      return;
    }

    document.startViewTransition(async () => {
      this.#content.innerHTML = await page.render();
      await page.afterRender();

      initPushToggle();
      this.#updateLogoutButton();
    });

    function updatePushIcon() {
      const enabled = localStorage.getItem("pushEnabled") === "true";

      icon.src = enabled ? ICON_ON : ICON_OFF;
      icon.alt = enabled ? "Notifikasi aktif" : "Notifikasi nonaktif";
    }

    const page = routes[url];
    if (!page) return;
    this.#updateLogoutButton();
  }
}

export default App;
