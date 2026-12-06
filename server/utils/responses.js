function sendError(res, status, message, details) {
  return res.status(status).json({
    error: message,
    ...(details ? { details } : {})
  })
}

function sendSuccess(res, status, data) {
  return res.status(status).json(data)
}

export { sendError, sendSuccess }
