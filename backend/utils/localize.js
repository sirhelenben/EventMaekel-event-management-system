
export const localizedCategoryName = (category, language) => {
  if (!category) return '';
  if (language === 'am' && category.nameAm) return category.nameAm;
  return category.name;
};