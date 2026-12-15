import reducer, { DataExportFilterDefaultState, getIsFilterActive } from './dataExport'
import * as actions from '../actions/dataExport'

describe('dataExport reducer', () => {
  const filter = { status: 'Uppladdat', createdFrom: '', createdTo: '2026-11-30' }

  test('starts without a filter', () => {
    expect(reducer(undefined, {}).dataExportList.filter).toEqual({
      status: '',
      createdFrom: '',
      createdTo: '',
      statusUpdatedFrom: '',
      statusUpdatedTo: '',
    })
  })

  test('stores the filter the list was fetched with', () => {
    const state = reducer(undefined, {
      type: actions.FETCH_DATA_EXPORT_LIST_SUCCESS,
      response: { content: [], page: { number: 0, size: 10, totalElements: 0 } },
      sortColumn: 'createdAt',
      sortDirection: 'DESC',
      filter,
    })

    expect(state.dataExportList.filter).toEqual(filter)
  })

  test('keeps the filter when the fetch fails', () => {
    const state = reducer(undefined, {
      type: actions.FETCH_DATA_EXPORT_LIST_FAILURE,
      payload: { error: { errorCode: 'UNKNOWN_INTERNAL_PROBLEM' } },
      filter,
    })

    expect(state.dataExportList.filter).toEqual(filter)
  })

  describe('getIsFilterActive', () => {
    const stateWithFilter = (dataExportFilter) => ({ dataExport: { dataExportList: { filter: dataExportFilter } } })

    test('is false when nothing is chosen', () => {
      expect(getIsFilterActive(stateWithFilter(DataExportFilterDefaultState))).toBe(false)
    })

    test('is true when only one end of the date range is chosen', () => {
      expect(getIsFilterActive(stateWithFilter({ ...DataExportFilterDefaultState, createdTo: '2026-11-30' }))).toBe(true)
    })

    test.each(['statusUpdatedFrom', 'statusUpdatedTo'])('is true when only %s of the Tidpunkt range is chosen', (field) => {
      expect(getIsFilterActive(stateWithFilter({ ...DataExportFilterDefaultState, [field]: '2026-11-10' }))).toBe(true)
    })
  })
})
