import HomePresenter from "../../presenters/home-presenter";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export default class HomePage {
  constructor() {
    this.presenter = new HomePresenter({ view: this });
  }

  async render() {
    return `
    <section class="container">
      <div class="home-header">
        <h1>Home Page</h1>

        <a href="#/add-story" class="btn-add-story">
          + Tambah Story
        </a>
      </div>

      <div id="storyList"></div>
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
  }

  showStories(stories) {
    const container = document.querySelector("#storyList");
    const MAX_LENGTH = 200;

    container.innerHTML = stories
      .map((story, index) => {
        const isLong = story.description.length > MAX_LENGTH;
        const shortText = story.description.slice(0, MAX_LENGTH);

        const date = new Date(story.createdAt).toLocaleDateString("id-ID", {
          day: "numeric",
          month: "long",
          year: "numeric",
        });

        return `
        <article class="story-item" data-id="${story.id}">
          <img
            src="${story.photoUrl}"
            alt="Foto cerita oleh ${story.name}"
          />

          <h2>
            ${story.name}
            <span class="story-date">• ${date}</span>
          </h2>

          <p
            class="story-desc"
            id="desc-${index}"
            data-full="${story.description}"
            data-short="${shortText}"
            data-expanded="false"
          >
            ${isLong ? shortText + "..." : story.description}
          </p>

          ${
            isLong
              ? `<button class="read-more" data-index="${index}">
                  Baca selengkapnya
                </button>`
              : ""
          }
        </article>
      `;
      })
      .join("");
  }

  showMap(stories) {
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
