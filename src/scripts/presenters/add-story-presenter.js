import StoryModel from "../data/story-model";

export default class AddStoryPresenter {
  constructor({ view }) {
    this.view = view;
  }

  isFormValid(description, photo, lat, lon) {
    const wordCount = description.trim().split(/\s+/).length;

    if (wordCount < 2) return false;
    if (!photo) return false;
    if (!lat || !lon) return false;

    return true;
  }

  async validateForm(description, photo, lat, lon) {
    const messageEl = document.querySelector("#formMessage");
    messageEl.textContent = "";
    messageEl.className = "form-message";

    const wordCount = description.trim().split(/\s+/).length;

    if (wordCount < 2) {
      messageEl.textContent = "Deskripsi minimal 2 kata.";
      messageEl.classList.add("error");
      return false;
    }

    if (!photo) {
      messageEl.textContent = "Foto wajib diunggah.";
      messageEl.classList.add("error");
      return false;
    }

    if (!lat || !lon) {
      messageEl.textContent = "Silakan pilih lokasi pada peta.";
      messageEl.classList.add("error");
      return false;
    }

    return true;
  }

  async addStory(data) {
    if (!data.lat || !data.lon) {
      this.view.onError("Silakan pilih lokasi di peta");
      return;
    }

    const result = await StoryModel.addStory(data);

    if (!result.error) {
      this.view.onSuccess();
    } else {
      this.view.onError(result.message);
    }
  }
}
