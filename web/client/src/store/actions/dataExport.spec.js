import { vi } from 'vitest'
import { mockStore } from '@/testUtils/actionUtils'
import * as actions from './dataExport'
import * as api from '../../api/dataExport.api'
import { DataExportListDefaultState } from '../reducers/dataExport'

describe('dataExport actions', () => {
  const appliedFilter = { status: 'Skapad', createdFrom: '2026-11-01', createdTo: '' }
  const response = { content: [], page: { number: 0, size: 10, totalElements: 0 } }
  let store

  beforeEach(() => {
    store = mockStore({
      dataExport: {
        isFetching: false,
        dataExportList: { ...DataExportListDefaultState, sortColumn: 'status', sortDirection: 'ASC', filter: appliedFilter },
      },
    })
    vi.spyOn(api, 'fetchDataExportList').mockResolvedValue(response)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('fetchDataExportList', () => {
    test('keeps the applied filter and sort order when paging', async () => {
      await store.dispatch(actions.fetchDataExportList({ pageIndex: 2 }))

      expect(api.fetchDataExportList).toHaveBeenCalledWith({
        pageIndex: 2,
        sortColumn: 'status',
        sortDirection: 'ASC',
        filter: appliedFilter,
      })
    })

    test('uses a new filter and reports it with the result', async () => {
      const newFilter = { status: '', createdFrom: '', createdTo: '2026-11-30' }

      await store.dispatch(actions.fetchDataExportList({ pageIndex: 0, filter: newFilter }))

      expect(api.fetchDataExportList).toHaveBeenCalledWith(expect.objectContaining({ pageIndex: 0, filter: newFilter }))
      expect(store.getActions()).toEqual([
        { type: actions.FETCH_DATA_EXPORT_LIST_REQUEST },
        {
          type: actions.FETCH_DATA_EXPORT_LIST_SUCCESS,
          response,
          sortColumn: 'status',
          sortDirection: 'ASC',
          filter: newFilter,
        },
      ])
    })

    test('reports the requested filter on failure', async () => {
      const error = { error: { errorCode: 'UNKNOWN_INTERNAL_PROBLEM' } }
      api.fetchDataExportList.mockRejectedValue(error)

      await store.dispatch(actions.fetchDataExportList()).catch(() => {})

      expect(store.getActions()[1]).toEqual({
        type: actions.FETCH_DATA_EXPORT_LIST_FAILURE,
        payload: error,
        filter: appliedFilter,
      })
    })
  })
})
