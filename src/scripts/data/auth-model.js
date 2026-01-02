const AuthModel = {
  login(token) {
    localStorage.setItem("token", token);
    localStorage.setItem("isLogin", "true");
  },

  logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("isLogin");
  },

  isLogin() {
    return localStorage.getItem("isLogin") === "true";
  },

  getToken() {
    return localStorage.getItem("token");
  },
};

export default AuthModel;
