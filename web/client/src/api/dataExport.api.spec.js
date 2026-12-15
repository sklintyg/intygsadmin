import { vi } from 'vitest'
import * as utils from './utils'
import { fetchDataExportList } from './dataExport.api'

describe('dataExport api', () => {
  beforeEach(() => {
    vi.spyOn(utils, 'makeServerRequest').mockResolvedValue({})
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  const requestedUrl = () => utils.makeServerRequest.mock.calls[0][0]

  test('sends no filter parameters when no filter is given', () => {
    fetchDataExportList({ pageIndex: 1, sortColumn: 'status', sortDirection: 'ASC' })

    expect(requestedUrl()).toEqual('dataExport?page=1&size=10&sort=status,ASC')
  })

  test('sends the encoded status and both dates of the filter', () => {
    fetchDataExportList({ filter: { status: 'Hämtar intyg', createdFrom: '2026-11-01', createdTo: '2026-11-30' } })

    expect(requestedUrl()).toEqual(
      'dataExport?size=10&sort=createdAt,DESC&status=H%C3%A4mtar%20intyg&createdFrom=2026-11-01&createdTo=2026-11-30'
    )
  })

  test('sends both Tidpunkt dates of the filter', () => {
    fetchDataExportList({ filter: { statusUpdatedFrom: '2026-11-10', statusUpdatedTo: '2026-11-20' } })

    expect(requestedUrl()).toEqual('dataExport?size=10&sort=createdAt,DESC&statusUpdatedFrom=2026-11-10&statusUpdatedTo=2026-11-20')
  })

  test('leaves out the parts of the filter that are empty', () => {
    fetchDataExportList({ filter: { status: '', createdFrom: '2026-11-01', createdTo: '', statusUpdatedFrom: '', statusUpdatedTo: '' } })

    expect(requestedUrl()).toEqual('dataExport?size=10&sort=createdAt,DESC&createdFrom=2026-11-01')
  })
})
