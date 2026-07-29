import axiosClient from './axiosClient';

export const getMyEvents = async () => {
  const { data } = await axiosClient.get('/events/my');
  return data;
};

export const getOrganizerBookings = async () => {
  const { data } = await axiosClient.get('/bookings/organizer');
  return data;
};

export const getOrganizerPayments = async () => {
  const { data } = await axiosClient.get('/payments/organizer');
  return data;
};
export const getBookingsForEvent = async (eventId) => {
  const { data } = await axiosClient.get(`/events/${eventId}/bookings`);
  return data;
};
export const checkInBooking = async (eventId, bookingNumber) => {
  const { data } = await axiosClient.post(`/events/${eventId}/check-in`, { bookingNumber });
  return data;
};