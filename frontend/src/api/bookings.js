import axiosClient from './axiosClient';

export const createBooking = async (bookingData) => {
  const { data } = await axiosClient.post('/bookings', bookingData);
  return data;
};

export const getMyBookings = async () => {
  const { data } = await axiosClient.get('/bookings/my');
  return data;
};
export const getAllBookings = async () => {
  const { data } = await axiosClient.get('/bookings');
  return data;
};

export const updateBookingStatus = async (id, status) => {
  const { data } = await axiosClient.put(`/bookings/${id}/status`, { status });
  return data;
};