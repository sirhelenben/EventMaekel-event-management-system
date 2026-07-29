import axiosClient from './axiosClient';

export const createEvent = async (eventData) => {
  const { data } = await axiosClient.post('/events', eventData);
  return data;
};

export const updateEvent = async (id, eventData) => {
  const { data } = await axiosClient.put(`/events/${id}`, eventData);
  return data;
};

export const deleteEvent = async (id) => {
  const { data } = await axiosClient.delete(`/events/${id}`);
  return data;
};
export const getPendingEvents = async () => {
  const { data } = await axiosClient.get('/events/pending');
  return data;
};

export const updateApprovalStatus = async (id, approvalStatus) => {
  const { data } = await axiosClient.put(`/events/${id}/approval`, { approvalStatus });
  return data;
};