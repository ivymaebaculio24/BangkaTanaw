const API_BASE = 'https://bangkatanaw.infinityfree.io/api'

async function request(path, options = {}) {
  let response

  try {
    response = await fetch(`${API_BASE}/${path}`, {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    })
  } catch {
    throw new Error('Cannot connect to the server. Check your internet connection.')
  }

  const responseText = await response.text()
  let data = {}

  try {
    data = responseText ? JSON.parse(responseText) : {}
  } catch {
    throw new Error(`Invalid server response (${response.status}).`)
  }

  if (!response.ok) {
    const message = data.error || data.message

    throw new Error(
      typeof message === 'string'
        ? message
        : `Request failed (${response.status}).`
    )
  }

  return data
}

export const api = {
  get: (path) => request(path),

  post: (path, body) =>
    request(path, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  put: (path, body) =>
    request(path, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),

  del: (path) =>
    request(path, {
      method: 'DELETE',
    }),
}