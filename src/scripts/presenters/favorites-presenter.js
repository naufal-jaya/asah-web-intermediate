import { addFavorite, deleteFavorite, getAllFavorites } from "../utils/db";

export default class FavoritesPresenter {
  constructor({ view }) {
    this.view = view;
  }

  async loadFavorites() {
    const favorites = await getAllFavorites();
    this.view.showFavorites(favorites);
  }

  async removeFavorite(storyId) {
    await deleteFavorite(storyId);
    this.view.removeFavoriteUI(storyId);
  }
}
