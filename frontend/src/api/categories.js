import axiosClient from './axiosClient';

export const getCategories = async () => {
  const { data } = await axiosClient.get('/categories');
  return data;
};

export const createCategory = async (categoryData) => {
  const { data } = await axiosClient.post('/categories', categoryData);
  return data;
};

export const deleteCategory = async (id) => {
  const { data } = await axiosClient.delete(`/categories/${id}`);
  return data;
};