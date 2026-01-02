import Api from "./api";
import AuthModel from "./auth-model";

const StoryModel = {
  async getStories() {
    const token = AuthModel.getToken();
    return Api.getStories(token);
  },

  async addStory({ description, photo, lat, lon }) {
    const token = localStorage.getItem("token");

    const formData = new FormData();
    formData.append("description", description);
    formData.append("photo", photo);
    formData.append("lat", lat);
    formData.append("lon", lon);

    const response = await fetch("https://story-api.dicoding.dev/v1/stories", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    return response.json();
  },
};

export default StoryModel;
