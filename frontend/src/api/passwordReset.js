import axiosClient from './axiosClient';

export const requestPasswordReset = async (email) => {
  const { data } = await axiosClient.post('/auth/forgot-password', { email });
  return data;
};

export const resetPassword = async (token, password) => {
  const { data } = await axiosClient.post(`/auth/reset-password/${token}`, { password });
  return data;
};