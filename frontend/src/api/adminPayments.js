import axiosClient from './axiosClient';

export const getAllPayments = async () => {
  const { data } = await axiosClient.get('/payments');
  return data;
};