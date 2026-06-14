const paginate = (query) => {
  const page = Math.max(parseInt(query.page) || 1, 1);
  const limit = Math.min(parseInt(query.limit) || 100, 500);
  const offset = (page - 1) * limit;
  return { page, limit, offset };
};
const successResponse = (res, data, message = 'Success', statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};
const paginatedResponse = (res, rows, count, page, limit, message = 'Success') => {
  return res.status(200).json({
    success: true,
    message,
    data: rows,
    pagination: {
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit),
    },
  });
};
module.exports = { paginate, successResponse, paginatedResponse };