import axiosClient from './axiosClient';

export const getAllUsers = async (search = '') => {
  const { data } = await axiosClient.get('/auth/users', { params: search ? { search } : {} });
  return data;
};

export const getUserBookings = async (userId) => {
  const { data } = await axiosClient.get(`/auth/users/${userId}/bookings`);
  return data;
};