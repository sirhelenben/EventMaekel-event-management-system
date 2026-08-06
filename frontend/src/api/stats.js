import axiosClient from './axiosClient';

export const getDashboardStats = async () => {
  const { data } = await axiosClient.get('/stats/dashboard');
  return data;
};
export const getAIInsights = async () => {
  const { data } = await axiosClient.get('/stats/ai-insights');
  return data;
};
export const getPublicStats = async () => {
  const { data } = await axiosClient.get('/stats/public');
  return data;
};