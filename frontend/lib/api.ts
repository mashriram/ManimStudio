import axios from 'axios';

const API_BASE = 'http://localhost:8000';

export const api = axios.create({ baseURL: API_BASE });

export const uploadImage = async (file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  try {
      const res = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return res.data.url;
  } catch (error) {
      console.error("API Upload Error", error);
      throw error;
  }
};

export const renderProject = async (slides: any[]) => {
  const payload = { slides: slides.map(s => ({ id: s.id, objects: s.objects })) };
  const res = await api.post('/render', payload);
  return res.data.slides;
};