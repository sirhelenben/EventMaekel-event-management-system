import axiosClient from './axiosClient';

export const smartSearch = async (query) => {
  const { data } = await axiosClient.post('/search/smart', { query });
  return data;
};