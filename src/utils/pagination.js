export const paginate = async ({
  model,
  query = {},
  page = 1,
  pageSize = 6,
  sort = {}
}) => {

  if (!model) {
    throw new Error("Model is required");
  }

  const total = await model.countDocuments(query);

  const data = await model.find(query)
    .sort(sort)
    .skip((page - 1) * pageSize)
    .limit(pageSize);

  return {
    data,
    total,
    page,
    pages: Math.ceil(total / pageSize)
  };
};