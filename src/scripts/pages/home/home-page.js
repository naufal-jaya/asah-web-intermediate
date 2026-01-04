import HomePresenter from "../../presenters/home-presenter";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { renderStoryList } from "../../views/story-list-view";

export default class HomePage {
  constructor() {
    this.presenter = new HomePresenter({ view: this });
    this._map = null;

    this.isExpanded = false;
  }

  async render() {
        console.log("EXPANDED?", this.isExpanded);

    return `
    <section class="container">
      <div class="home-header">
        <h1>Home Page</h1>
        <a href="#/add-story" class="btn-add-story">+ Tambah Story</a>
      </div>

      <div id="storyList"></div>

      <div id="collapseWrapper" class="collapse-wrapper is-hidden">
        <button id="collapseBtn" class="btn-expand">
          ∧ Lihat lebih sedikit
        </button>
      </div>


      <div id="map" style="height:300px"></div>
    </section>
  `;
  }

  createBaseLayers() {
    return {
      OpenStreetMap: L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        { attribution: "&copy; OpenStreetMap contributors" }
      ),

      "Carto Dark": L.tileLayer(
        "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
        { attribution: "&copy; CARTO" }
      ),

      "Esri Satellite": L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        { attribution: "&copy; Esri" }
      ),
    };
  }

  async afterRender() {
    this.presenter.loadStories();

    document.querySelector("#logout")?.addEventListener("click", () => {
      this.presenter.handleLogout();
    });


    document
      .querySelector("#collapseBtn")
      ?.addEventListener("click", () => this._collapseStories());
  }

  _expandStories() {
    this.isExpanded = true;

    const container = document.querySelector("#storyList");
    container.innerHTML = "";

    renderStoryList({
      container,
      stories: this._allStories.slice(0, 24),
      showFavorite: true,
      onFavoriteClick: (story) => {
        this.presenter.toggleFavorite(story);
      },
    });

    document.querySelector("#collapseWrapper").classList.remove("is-hidden");
  }

  _collapseStories() {
    this.isExpanded = false;

    document.querySelector("#collapseWrapper").classList.add("is-hidden");

    this.showInitialStories(this._allStories);
  }

  showInitialStories(stories) {
    this._allStories = stories;

    const initialStories = stories.slice(0, 6);
    this._renderStoriesWithOverlay(initialStories);
  }

  _renderStoriesWithOverlay(stories) {
    const container = document.querySelector("#storyList");

    renderStoryList({
      container,
      stories,
      showFavorite: true,
      onFavoriteClick: (story) => {
        this.presenter.toggleFavorite(story);
      },
    });

    if (!this.isExpanded) {
      requestAnimationFrame(() => {
        const firstCard = container.querySelector("article");
        if (!firstCard) return;

        const cardHeight = firstCard.offsetHeight;
        const gap = 16; // SAMAKAN DENGAN CSS gap

        container.insertAdjacentHTML(
          "beforeend",
          `
        <div
          class="story-overlay-row"
          style="
            top: ${cardHeight + gap}px;
            height: ${cardHeight}px;
          "
        >
          <button class="btn-expand">
            Lihat story lain
          </button>
        </div>
        `
        );

        document
          .querySelector(".btn-expand")
          .addEventListener("click", () => this._expandStories());
      });
    }
  }

  _expandStories() {
    this.isExpanded = true;

    const expandedStories = this._allStories.slice(0, 24);

    const container = document.querySelector("#storyList");
    container.innerHTML = "";

    renderStoryList({
      container,
      stories: expandedStories,
      showFavorite: true,
      onFavoriteClick: (story) => {
        this.presenter.toggleFavorite(story);
      },
    });
  }

  showStories(stories) {
    const container = document.querySelector("#storyList");

    renderStoryList({
      container,
      stories,
      showFavorite: true,
      onFavoriteClick: (story) => {
        this.presenter.toggleFavorite(story);
      },
    });
  }

  _initFavoriteButtons(stories) {
    document.querySelectorAll(".btn-fav").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.id;
        const story = stories.find((s) => s.id === id);

        this.presenter.toggleFavorite(story);
      });
    });
  }

  updateFavoriteUI(storyId, isFavorite) {
    const btn = document.querySelector(`.btn-fav[data-id="${storyId}"]`);
    if (!btn) return;

    btn.textContent = isFavorite ? "🐣" : "🥚";
  }

  showMap(stories) {
    if (this._map) return;
    console.log("showMap called");

    this.map = L.map("map").setView([0, 0], 2);

    this.baseLayers = this.createBaseLayers();
    this.baseLayers["OpenStreetMap"].addTo(this.map);

    this.markers = {};
    this.activeMarker = null;

    stories.forEach((story) => {
      if (story.lat && story.lon) {
        const marker = L.marker([story.lat, story.lon]).addTo(this.map)
          .bindPopup(`
          <strong>${story.name}</strong><br>
          ${story.description}
        `);

        this.markers[story.id] = marker;
      }
    });

    if (stories[0]?.lat && stories[0]?.lon) {
      this.map.setView([stories[0].lat, stories[0].lon], 4);
    }

    L.control.layers(this.baseLayers).addTo(this.map);
  }
}
