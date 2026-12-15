import faqApiClient from "../../Api/axios.js";

// GET /admin/faqs returns { categories, faqs }; askQuestion posts to /admin/faqs/questions.
const unwrap = (response) => response.data?.data ?? response.data;

const faqApi = {
  async list() {
    const response = await faqApiClient.get('/api/admin/faqs');
    return unwrap(response);
  },
  async create(faq) {
    const response = await faqApiClient.post('/api/admin/faqs', faq);
    return unwrap(response);
  },
  async update(id, faq) {
    const response = await faqApiClient.put(`/api/admin/faqs/${encodeURIComponent(id)}`, faq);
    return unwrap(response);
  },
  async remove(id) {
    await faqApiClient.delete(`/api/admin/faqs/${encodeURIComponent(id)}`);
  },
  async createCategory(category) {
    const response = await faqApiClient.post('/api/admin/faqs/categories', category);
    return unwrap(response);
  },
  async askQuestion(request) {
    const response = await faqApiClient.post('/api/admin/faqs/questions', request);
    return unwrap(response);
  }
};

export default faqApi;
