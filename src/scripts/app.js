import routes from "./routes/routes";
import { getActiveRoute } from "./routes/url-parser";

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

    const page = routes[url];
    if (!page) return;
    this.#updateLogoutButton();

    document.startViewTransition(async () => {
      this.#content.innerHTML = await page.render();
      await page.afterRender();
      this.#updateLogoutButton();
    });
  }
}

export default App;
