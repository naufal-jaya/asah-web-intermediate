import AuthModel from "../data/auth-model";
import StoryModel from "../data/story-model";

export default class HomePresenter {
  constructor({ view }) {
    this.view = view;
  }

  async loadStories() {
    const result = await StoryModel.getStories();

    if (!result.error) {
      this.view.showStories(result.listStory.slice(0, 3));
      this.view.showMap(result.listStory);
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
}
