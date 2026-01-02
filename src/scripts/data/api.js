const BASE_URL = "https://story-api.dicoding.dev/v1";

const Api = {
  async register(name, email, password) {
    const response = await fetch("https://story-api.dicoding.dev/v1/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name,
        email,
        password,
      }),
    });

    return response.json();
  },

  async login(email, password) {
    const response = await fetch(`${BASE_URL}/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    return response.json();
  },

  async getStories(token) {
    const response = await fetch(`${BASE_URL}/stories?location=1`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.json();
  },
};

export default Api;
