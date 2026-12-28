import { API_URL } from '@/api/http'

const BY_STATUS = {
  400: 'The server rejected these values. Check the form and try again.',
  401: 'You need to sign in again.',
  403: 'Your account is not allowed to do this.',
  404: 'This was not found on the server. It may have been deleted.',
  409: 'This conflicts with existing data. It may be in use elsewhere.',
}

export function errorMessage(error) {
  if (!error.response) return `Can't reach the server at ${API_URL}. Check that the API is running and allows this site.`
  const { status, data } = error.response
  if (data?.errors) return Object.values(data.errors).flat().join(' ')
  if (status < 500) {
    if (typeof data === 'string' && data && data.length < 200) return data
    if (data?.message) return data.message
  }
  return BY_STATUS[status] ?? `The server failed to handle this request (${status}).`
}
