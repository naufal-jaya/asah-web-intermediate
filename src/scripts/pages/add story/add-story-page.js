import AddStoryPresenter from "../../presenters/add-story-presenter";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export default class AddStoryPage {
  constructor() {
    this.presenter = new AddStoryPresenter({ view: this });
    this.lat = null;
    this.lon = null;
  }

  async render() {
    return `
    <section class="container add-story">
        <h1>Tambah Story</h1>
        <form id="addStoryForm" class="story-form story-card">
            <label for="description">
            Cerita
            <textarea
                id="description"
                placeholder="Tulis ceritamu..."
                required
            ></textarea>
            </label>

            <label for="photo">
            Foto
            <input type="file" id="photo" accept="image/*" required />
            </label>
            <button type="button" id="openCamera" class="btn-secondary" class="btn-camera">
            Gunakan Kamera
            </button>

            <div id="cameraWrapper" style="display:none;">
            <video id="camera" autoplay></video>
            <button type="button" id="capturePhoto">Ambil Foto</button>
            <button type="button" id="closeCamera">Tutup Kamera</button>
            </div>

            <canvas id="canvas" style="display:none;"></canvas>

            <label for="map">
            Pilih lokasi cerita
            </label>
            <div class="map-wrapper">
            <div id="map"></div>
            <p id="locationText">Klik peta untuk memilih lokasi</p>
            </div>

            <p id="formMessage" class="form-message"></p>
            <button type="submit" class="btn-primary" disabled>
            Kirim Story
            </button>
        </form>
    </section>
    `;
  }

  async afterRender() {
    this.initMap();
    this.stream = null;

    document.querySelector("#description").addEventListener("input", () => {
      this.updateSubmitButton();
    });

    document.querySelector("#photo").addEventListener("change", () => {
      this.updateSubmitButton();
    });

    document
      .querySelector("#openCamera")
      .addEventListener("click", async () => {
        const video = document.querySelector("#camera");
        const wrapper = document.querySelector("#cameraWrapper");

        this.stream = await navigator.mediaDevices.getUserMedia({
          video: true,
        });
        video.srcObject = this.stream;

        wrapper.style.display = "block";
      });

    document.querySelector("#capturePhoto").addEventListener("click", () => {
      const video = document.querySelector("#camera");
      const canvas = document.querySelector("#canvas");
      const photoInput = document.querySelector("#photo");

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      const ctx = canvas.getContext("2d");
      ctx.drawImage(video, 0, 0);

      canvas.toBlob((blob) => {
        const file = new File([blob], "camera-photo.jpg", {
          type: "image/jpeg",
        });

        const dataTransfer = new DataTransfer();
        dataTransfer.items.add(file);
        photoInput.files = dataTransfer.files;

        this.updateSubmitButton();
        this.stopCamera();
      });
    });

    document.querySelector("#closeCamera").addEventListener("click", () => {
      this.stopCamera();
    });

    this.updateSubmitButton();

    document
      .querySelector("#addStoryForm")
      .addEventListener("submit", async (e) => {
        e.preventDefault();

        if (e.target.querySelector("button[type='submit']").disabled) return;

        const description = document.querySelector("#description").value;
        const photo = document.querySelector("#photo").files[0];

        const isValid = this.presenter.validateForm(
          description,
          photo,
          this.lat,
          this.lon
        );

        if (!isValid) return;

        try {
          await this.presenter.addStory({
            description,
            photo,
            lat: this.lat,
            lon: this.lon,
          });

          const messageEl = document.querySelector("#formMessage");
          messageEl.textContent = "Story berhasil dikirim 🎉";
          messageEl.classList.remove("error");
          messageEl.classList.add("success");

          e.target.reset();
        } catch (error) {
          const messageEl = document.querySelector("#formMessage");
          messageEl.textContent = "Gagal mengirim story. Coba lagi.";
          messageEl.classList.add("error");
        }
      });
  }

  initMap() {
    this.map = L.map("map").setView([0, 0], 2);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(this.map);

    let marker = null;

    this.map.on("click", (e) => {
      this.lat = e.latlng.lat;
      this.lon = e.latlng.lng;

      document.querySelector(
        "#locationText"
      ).textContent = `Lokasi dipilih: ${this.lat.toFixed(
        4
      )}, ${this.lon.toFixed(4)}`;

      if (marker) this.map.removeLayer(marker);
      marker = L.marker([this.lat, this.lon]).addTo(this.map);

      this.updateSubmitButton();
    });
  }

  updateSubmitButton() {
    const description = document.querySelector("#description").value;
    const photo = document.querySelector("#photo").files[0];
    const submitBtn = document.querySelector("button[type='submit']");
    const messageEl = document.querySelector("#formMessage");

    const wordCount = description.trim().split(/\s+/).length;

    messageEl.textContent = "";
    messageEl.className = "form-message";

    if (wordCount < 2) {
      messageEl.textContent = "Deskripsi minimal 2 kata.";
      messageEl.classList.add("error");
      submitBtn.disabled = true;
      return;
    }

    if (!photo) {
      messageEl.textContent = "Foto wajib diunggah.";
      messageEl.classList.add("error");
      submitBtn.disabled = true;
      return;
    }

    if (!this.lat || !this.lon) {
      messageEl.textContent = "Silakan pilih lokasi pada peta.";
      messageEl.classList.add("error");
      submitBtn.disabled = true;
      return;
    }

    submitBtn.disabled = false;
  }

  stopCamera() {
    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop());
      this.stream = null;
    }

    document.querySelector("#cameraWrapper").style.display = "none";
  }

  onSuccess() {
    alert("Story berhasil ditambahkan");
    window.location.hash = "/";
  }

  onError(message) {
    alert(message);
  }
}
