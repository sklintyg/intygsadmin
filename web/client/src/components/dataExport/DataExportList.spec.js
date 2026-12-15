import React from 'react'
import { vi } from 'vitest'
import { renderWithRedux, screen, userEvent, waitFor, within } from '@/testUtils'
import * as api from '../../api/dataExport.api'
import { DataExportListDefaultState } from '../../store/reducers/dataExport'
import DataExportList from './DataExportList'

const updatedRow = {
  terminationId: '550e8400-e29b-41d4-a716-446655440000',
  status: 'Kryptonyckel skickad',
  created: '2025-01-15 10:00:00',
  statusUpdated: '2025-01-16 09:30:00',
}

const notUpdatedRow = {
  terminationId: '6f1c2d3e-4b5a-4c6d-8e7f-9a0b1c2d3e4f',
  status: 'Kvitterad',
  created: '2025-01-14 08:00:00',
  statusUpdated: null,
}

const rows = [updatedRow, notUpdatedRow]

describe('DataExportList', () => {
  beforeEach(() => {
    vi.spyOn(api, 'fetchDataExportList').mockResolvedValue({ content: rows, page: { number: 0, size: 10, totalElements: rows.length } })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  const renderList = async () => {
    renderWithRedux(<DataExportList />, {
      preloadedState: {
        dataExport: {
          dataExportList: { ...DataExportListDefaultState, content: rows, start: 1, end: rows.length, totalElements: rows.length },
        },
      },
    })
    await waitFor(() => expect(api.fetchDataExportList).toHaveBeenCalled())
  }

  const columnIndex = (name) => screen.getAllByRole('columnheader').indexOf(screen.getByRole('columnheader', { name }))

  const tidpunktCell = (terminationId) => {
    const row = screen.getByRole('cell', { name: terminationId }).closest('tr')
    return within(row).getAllByRole('cell')[columnIndex('Tidpunkt')]
  }

  test('shows the columns in order', async () => {
    await renderList()

    expect(screen.getAllByRole('columnheader').map((header) => header.textContent.trim())).toEqual([
      'Status',
      'Tidpunkt',
      'Organisationsnummer',
      'HSA-ID',
      'Personnummer',
      'E-postadress',
      'Mobilnummer',
      'Skapad',
      'Administratör',
      'Dataexport-ID',
      '',
    ])
  })

  test('shows when the current status was set', async () => {
    await renderList()

    expect(tidpunktCell(updatedRow.terminationId)).toHaveTextContent('2025-01-16 09:30')
  })

  test('leaves the Tidpunkt empty when it is not known', async () => {
    await renderList()

    expect(tidpunktCell(notUpdatedRow.terminationId)).toBeEmptyDOMElement()
  })

  test('sorts on Tidpunkt when its header is clicked', async () => {
    const user = userEvent.setup()
    await renderList()

    await user.click(screen.getByRole('button', { name: 'Tidpunkt' }))

    expect(api.fetchDataExportList).toHaveBeenLastCalledWith(expect.objectContaining({ sortColumn: 'statusUpdated' }))
  })
})
