import axiosClient from './axiosClient';

export const initializePayment = async (bookingId) => {
  const { data } = await axiosClient.post('/payments/initialize', { bookingId });
  return data;
};

export const verifyPayment = async (txRef) => {
  const { data } = await axiosClient.get(`/payments/verify/${txRef}`);
  return data;
};