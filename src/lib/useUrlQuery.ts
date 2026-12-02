import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { paramsToQuery, queryToParams } from './queryParams'
import { usePrefsStore } from '../stores/uiStore'
import type { CaseQuery } from '../services/types'

/** Search state from the URL, with the viewer's remembered page size as the default. */
export function useUrlQuery(): [CaseQuery, (q: CaseQuery) => void] {
  const [params, setParams] = useSearchParams()
  const pageSize = usePrefsStore((s) => s.pageSize)
  const query = useMemo(() => {
    const q = paramsToQuery(params)
    return { ...q, pageSize: q.pageSize ?? pageSize }
  }, [params, pageSize])
  const setQuery = useCallback(
    (q: CaseQuery) => {
      const p = queryToParams(q)
      // Keep other params (e.g. ?tab= on Case Detail).
      for (const key of ['tab']) if (params.get(key)) p.set(key, params.get(key)!)
      if (Number(p.get('size')) === pageSize) p.delete('size')
      setParams(p)
    },
    [setParams, pageSize, params],
  )
  return [query, setQuery]
}
