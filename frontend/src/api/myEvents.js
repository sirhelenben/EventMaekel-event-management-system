import axiosClient from './axiosClient';

export const createMyEvent = async (eventData) => {
  const { data } = await axiosClient.post('/events', eventData);
  return data;
};

export const getMyEvents = async () => {
  const { data } = await axiosClient.get('/events/my');
  return data;
};