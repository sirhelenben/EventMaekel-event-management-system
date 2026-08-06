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
export const navItems = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/events', label: 'Events' },
  { to: '/admin/categories', label: 'Categories' },
  { to: '/admin/customers', label: 'Customers' },
  { to: '/admin/payments', label: 'Payments' },
  { to: '/admin/analytics', label: 'AI analytics' },
  { to: '/create-event', label: '+ Create event' },
];
