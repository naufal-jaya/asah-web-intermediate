import HomePage from "../pages/home/home-page";
import AboutPage from "../pages/about/about-page";
import LoginPage from "../pages/login/login-page.js";
import RegisterPage from "../pages/register/register-page.js";
import AddStoryPage from "../pages/add story/add-story-page.js";
import FavoritesPage from "../pages/favorites/favorites-page.js";

const routes = {
  "/": new HomePage(),
  "/about": new AboutPage(),
  "/register": new RegisterPage(),
  "/add-story": new AddStoryPage(),
  "/login": new LoginPage(),
  "/favorites": new FavoritesPage(),
};


export default routes;
