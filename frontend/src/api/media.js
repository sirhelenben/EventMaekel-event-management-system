import axiosClient from './axiosClient';

export const uploadEventMedia = async (eventId, images, video) => {
  const formData = new FormData();
  images.forEach((file) => formData.append('images', file));
  if (video) formData.append('video', video);

  const { data } = await axiosClient.post(`/events/${eventId}/media`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
};