import axiosClient from './axiosClient';

export const initializeFeaturePayment = async (eventId) => {
  const { data } = await axiosClient.post(`/events/${eventId}/feature/initialize`);
  return data;
};
export const verifyFeaturePayment = async (txRef) => {
  const { data } = await axiosClient.get(`/events/feature/verify/${txRef}`);
  return data;
};