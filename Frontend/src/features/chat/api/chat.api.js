import api from "../../../lib/axios.instance";

export const chatApi = {
  ask: (message) => api.post("/chat", message),
};
