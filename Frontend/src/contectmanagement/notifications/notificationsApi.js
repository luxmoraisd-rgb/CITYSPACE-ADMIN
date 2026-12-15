import client from "../../Api/axios.js";

const unwrap = (response) => response.data?.data ?? response.data;

const notificationApi = {
  async list() {
    const response = await client.get('/api/admin/notifications');
    return unwrap(response);
  },
  async create(notification) {
    const response = await client.post('/api/admin/notifications', notification);
    return unwrap(response);
  }
};

export default notificationApi;
