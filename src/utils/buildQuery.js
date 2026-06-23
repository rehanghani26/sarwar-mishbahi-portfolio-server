export const buildQuery = ({
  category = '',
  search = ''
} = {}) => {
  const query = {};

  if (category.trim()) {
    query.category = category.trim();
  }

  const cleanSearch = search.trim();

  if (cleanSearch) {
    query.$or = [
      { title: { $regex: cleanSearch, $options: 'i' } },
      { summary: { $regex: cleanSearch, $options: 'i' } },
      { tags: { $regex: cleanSearch, $options: 'i' } },
      { references: { $regex: cleanSearch, $options: 'i' } }
    ];
  }

  return query;
};