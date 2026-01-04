import FavoritesPresenter from "../../presenters/favorites-presenter";
import { renderStoryList } from "../../views/story-list-view";

export default class FavoritesPage {
  constructor() {
    this.presenter = new FavoritesPresenter({ view: this });
  }

  async render() {
    return `
      <section class="container">
        <div class="favorites-header">
            <h1>🐣 Favorite Stories</h1>
        </div>
        <div id="storyList"></div>
      </section>
    `;
  }

  async afterRender() {
    await this.presenter.loadFavorites();
  }

  showFavorites(stories) {
    const container = document.querySelector("#storyList");

    if (!stories.length) {
      container.innerHTML = `<p>Belum ada story favorit.</p>`;
      return;
    }

    renderStoryList({
      container,
      stories: stories.map((s) => ({ ...s, isFavorite: true })),
      showFavorite: true,
      onFavoriteClick: (story) => {
        this.presenter.removeFavorite(story.id);
      },
    });
  }

  _initRemoveButtons() {
    document.querySelectorAll(".btn-remove").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.presenter.removeFavorite(btn.dataset.id);
      });
    });
  }

  removeFavoriteUI(storyId) {
    document.querySelector(`.story-item[data-id="${storyId}"]`)?.remove();
  }
}
