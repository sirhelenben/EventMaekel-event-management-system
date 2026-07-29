import axiosClient from './axiosClient';

export const getEvents = async (filters = {}) => {
  const { data } = await axiosClient.get('/events', { params: filters });
  return data;
};

export const getEventById = async (id) => {
  const { data } = await axiosClient.get(`/events/${id}`);
  return data;
};
