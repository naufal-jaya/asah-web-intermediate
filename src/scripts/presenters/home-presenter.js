import AuthModel from "../data/auth-model";
import StoryModel from "../data/story-model";
import { addFavorite, deleteFavorite, getAllFavorites } from "../utils/db";

export default class HomePresenter {
  constructor({ view }) {
    this.view = view;
  }

  async loadStories() {
    const result = await StoryModel.getStories();
    const favorites = await getAllFavorites();

    const favoriteMap = new Map(favorites.map((story) => [story.id, true]));

    if (!result.error) {
      this.allStories = result.listStory.map((story) => ({
        ...story,
        isFavorite: favoriteMap.has(story.id),
      }));

      this.view.showInitialStories(this.allStories);
      this.view.showMap(this.allStories);
    }
  }

  handleLogout() {
    AuthModel.logout();
    window.location.hash = "/login";
  }

  focusStory(storyId) {
    const marker = this.view.markers[storyId];
    if (!marker) return;

    // reset marker lama
    if (this.view.activeMarker) {
      this.view.activeMarker.setIcon(new L.Icon.Default());
    }

    // highlight marker baru
    const highlightIcon = L.icon({
      iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
      shadowUrl:
        "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      iconSize: [30, 45],
      iconAnchor: [15, 45],
    });

    marker.setIcon(highlightIcon);
    marker.openPopup();
    this.view.map.setView(marker.getLatLng(), 6);

    this.view.activeMarker = marker;
  }

  async toggleFavorite(story) {
    if (story.isFavorite) {
      await deleteFavorite(story.id);
      story.isFavorite = false;
    } else {
      await addFavorite(story);
      story.isFavorite = true;
    }

    this.view.updateFavoriteUI(story.id, story.isFavorite);
  }
}
