import { useCallback, useState } from 'react'
import { apiRequest } from '../services/api'

export function useApi<T>() {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const execute = useCallback(async (path: string, options: RequestInit = {}) => {
    setLoading(true)
    setError(null)
    try {
      const result = await apiRequest<T>(path, options)
      setData(result)
      return result
    } catch (requestError) {
      const message =
        requestError instanceof Error ? requestError.message : 'An unexpected error occurred.'
      setError(message)
      throw requestError
    } finally {
      setLoading(false)
    }
  }, [])

  return { data, loading, error, execute }
}
