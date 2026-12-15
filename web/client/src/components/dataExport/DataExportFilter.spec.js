import React from 'react'
import { vi } from 'vitest'
import { renderWithRedux, screen, userEvent, within } from '@/testUtils'
import * as api from '../../api/dataExport.api'
import { DataExportFilterDefaultState, DataExportListDefaultState } from '../../store/reducers/dataExport'
import DataExportFilter from './DataExportFilter'

describe('DataExportFilter', () => {
  beforeEach(() => {
    vi.spyOn(api, 'fetchDataExportList').mockResolvedValue({ content: [], page: { number: 0, size: 10, totalElements: 0 } })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  const typeDate = async (user, label, value) => {
    await user.type(screen.getByLabelText(label), value)
    await user.tab()
  }

  test('fetches the first page with the chosen status and dates', async () => {
    const user = userEvent.setup()
    renderWithRedux(<DataExportFilter />)

    await user.selectOptions(screen.getByLabelText('Status'), 'Kvitterad')
    await typeDate(user, 'Skapad från', '2026-11-01')
    await typeDate(user, 'Skapad till', '2026-11-30')
    await user.click(screen.getByRole('button', { name: 'Filtrera' }))

    expect(api.fetchDataExportList).toHaveBeenCalledWith(
      expect.objectContaining({
        pageIndex: 0,
        filter: { status: 'Kvitterad', createdFrom: '2026-11-01', createdTo: '2026-11-30', statusUpdatedFrom: '', statusUpdatedTo: '' },
      })
    )
  })

  test('fetches the first page with the chosen Tidpunkt dates', async () => {
    const user = userEvent.setup()
    renderWithRedux(<DataExportFilter />)

    await typeDate(user, 'Tidpunkt från', '2026-11-10')
    await typeDate(user, 'Tidpunkt till', '2026-11-20')
    await user.click(screen.getByRole('button', { name: 'Filtrera' }))

    expect(api.fetchDataExportList).toHaveBeenCalledWith(
      expect.objectContaining({
        pageIndex: 0,
        filter: { status: '', createdFrom: '', createdTo: '', statusUpdatedFrom: '2026-11-10', statusUpdatedTo: '2026-11-20' },
      })
    )
  })

  test('does not fetch when the Tidpunkt end date is before the start date', async () => {
    const user = userEvent.setup()
    renderWithRedux(<DataExportFilter />)

    await typeDate(user, 'Tidpunkt från', '2026-11-20')
    await typeDate(user, 'Tidpunkt till', '2026-11-10')
    await user.click(screen.getByRole('button', { name: 'Filtrera' }))

    const tidpunktTillField = screen.getByText('Tidpunkt till').parentElement
    expect(within(tidpunktTillField).getByText('Till-datumet kan inte vara före från-datumet.')).toBeInTheDocument()
    expect(api.fetchDataExportList).not.toHaveBeenCalled()
  })

  test('does not fetch when the end date is before the start date', async () => {
    const user = userEvent.setup()
    renderWithRedux(<DataExportFilter />)

    await typeDate(user, 'Skapad från', '2026-11-30')
    await typeDate(user, 'Skapad till', '2026-11-01')
    await user.click(screen.getByRole('button', { name: 'Filtrera' }))

    expect(screen.getByText('Till-datumet kan inte vara före från-datumet.')).toBeInTheDocument()
    expect(api.fetchDataExportList).not.toHaveBeenCalled()
  })

  test('clears the filter and fetches every data export on reset', async () => {
    const user = userEvent.setup()
    renderWithRedux(<DataExportFilter />)

    await user.selectOptions(screen.getByLabelText('Status'), 'Skapad')
    await typeDate(user, 'Tidpunkt från', '2026-11-10')
    await user.click(screen.getByRole('button', { name: 'Återställ' }))

    expect(screen.getByLabelText('Status')).toHaveValue('')
    expect(screen.getByLabelText('Tidpunkt från')).toHaveValue('')
    expect(api.fetchDataExportList).toHaveBeenCalledWith(
      expect.objectContaining({
        pageIndex: 0,
        filter: { status: '', createdFrom: '', createdTo: '', statusUpdatedFrom: '', statusUpdatedTo: '' },
      })
    )
  })

  test('shows a format error under the date and does not fetch when a date is not åååå-mm-dd', async () => {
    const user = userEvent.setup()
    renderWithRedux(<DataExportFilter />)

    await typeDate(user, 'Skapad från', '2026-11')
    await user.click(screen.getByRole('button', { name: 'Filtrera' }))

    const skapadFranField = screen.getByText('Skapad från').parentElement
    expect(within(skapadFranField).getByText('Ange datum i formatet åååå-mm-dd.')).toBeInTheDocument()
    expect(api.fetchDataExportList).not.toHaveBeenCalled()
  })

  test('fetches when the from and to dates are the same day', async () => {
    const user = userEvent.setup()
    renderWithRedux(<DataExportFilter />)

    await typeDate(user, 'Tidpunkt från', '2026-11-15')
    await typeDate(user, 'Tidpunkt till', '2026-11-15')
    await user.click(screen.getByRole('button', { name: 'Filtrera' }))

    expect(api.fetchDataExportList).toHaveBeenCalledWith(
      expect.objectContaining({
        pageIndex: 0,
        filter: { status: '', createdFrom: '', createdTo: '', statusUpdatedFrom: '2026-11-15', statusUpdatedTo: '2026-11-15' },
      })
    )
  })

  test('removes the error message once the dates are corrected', async () => {
    const user = userEvent.setup()
    renderWithRedux(<DataExportFilter />)
    await typeDate(user, 'Skapad från', '2026-11-30')
    await typeDate(user, 'Skapad till', '2026-11-01')
    await user.click(screen.getByRole('button', { name: 'Filtrera' }))

    await user.clear(screen.getByLabelText('Skapad till'))
    await typeDate(user, 'Skapad till', '2026-12-01')
    await user.click(screen.getByRole('button', { name: 'Filtrera' }))

    expect(screen.queryByText('Till-datumet kan inte vara före från-datumet.')).not.toBeInTheDocument()
    expect(api.fetchDataExportList).toHaveBeenCalledWith(
      expect.objectContaining({
        filter: { status: '', createdFrom: '2026-11-30', createdTo: '2026-12-01', statusUpdatedFrom: '', statusUpdatedTo: '' },
      })
    )
  })

  test('clears an error message on reset', async () => {
    const user = userEvent.setup()
    renderWithRedux(<DataExportFilter />)
    await typeDate(user, 'Skapad från', '2026-11-30')
    await typeDate(user, 'Skapad till', '2026-11-01')
    await user.click(screen.getByRole('button', { name: 'Filtrera' }))

    await user.click(screen.getByRole('button', { name: 'Återställ' }))

    expect(screen.queryByText('Till-datumet kan inte vara före från-datumet.')).not.toBeInTheDocument()
  })

  test('starts from the filter already applied', () => {
    renderWithRedux(<DataExportFilter />, {
      preloadedState: {
        dataExport: {
          dataExportList: {
            ...DataExportListDefaultState,
            filter: { ...DataExportFilterDefaultState, status: 'Kvitterad', createdFrom: '2026-11-01' },
          },
        },
      },
    })

    expect(screen.getByLabelText('Status')).toHaveValue('Kvitterad')
    expect(screen.getByLabelText('Skapad från')).toHaveValue('2026-11-01')
  })
})
