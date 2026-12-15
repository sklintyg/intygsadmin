import React, { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import styled from 'styled-components'
import { Button, FormFeedback, Input } from 'reactstrap'
import DatePicker from '../datePicker'
import * as actions from '../../store/actions/dataExport'
import { DataExportFilterDefaultState, getFilter } from '../../store/reducers/dataExport'
import { validateDateFormat, validateFromDateBeforeToDate } from '../../utils/validation'
import { DATA_EXPORT_STATUSES } from './dataExportStatuses'

const FilterContainer = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 16px 24px;
  padding-top: 20px;
`

const Field = styled.div`
  display: flex;
  flex-direction: column;
`

const StatusSelect = styled(Input)`
  min-width: 220px;
`

// Level with the inputs, below the one-line labels, so a validation message under a date does
// not push the buttons down.
const Actions = styled.div`
  display: flex;
  gap: 8px;
  margin-top: 1.5em;
`

// Validates one from/to pair of the filter, writing a message under the field it concerns.
const validateDateRange = (filter, fromField, toField, messages) => {
  const from = filter[fromField]
  const to = filter[toField]

  if (from && validateDateFormat(from) !== 'ok') {
    messages[fromField] = validateDateFormat(from)
  }
  if (to && validateDateFormat(to) !== 'ok') {
    messages[toField] = validateDateFormat(to)
  }
  if (!messages[fromField] && !messages[toField] && from && to && validateFromDateBeforeToDate(from, to) !== 'ok') {
    messages[toField] = 'Till-datumet kan inte vara före från-datumet.'
  }
}

const validate = (filter) => {
  const messages = {}
  validateDateRange(filter, 'statusUpdatedFrom', 'statusUpdatedTo', messages)
  validateDateRange(filter, 'createdFrom', 'createdTo', messages)
  return messages
}

const DataExportFilter = () => {
  const dispatch = useDispatch()
  const appliedFilter = useSelector(getFilter)
  const [filter, setFilter] = useState(appliedFilter)
  const [validationMessages, setValidationMessages] = useState({})

  const setField = (field) => (value) => setFilter((current) => ({ ...current, [field]: value }))

  const fetchFirstPage = (newFilter) => dispatch(actions.fetchDataExportList({ pageIndex: 0, filter: newFilter }))

  const applyFilter = () => {
    const messages = validate(filter)
    setValidationMessages(messages)
    if (Object.keys(messages).length === 0) {
      fetchFirstPage(filter)
    }
  }

  const resetFilter = () => {
    setFilter(DataExportFilterDefaultState)
    setValidationMessages({})
    fetchFirstPage(DataExportFilterDefaultState)
  }

  return (
    <FilterContainer id="dataExportFilter">
      <Field>
        <label htmlFor="dataExportFilterStatus">Status</label>
        <StatusSelect
          id="dataExportFilterStatus"
          className="form-select"
          type="select"
          value={filter.status}
          onChange={(event) => setField('status')(event.target.value)}
        >
          <option value="">Alla</option>
          {DATA_EXPORT_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </StatusSelect>
      </Field>
      <Field>
        <label htmlFor="dataExportFilterStatusUpdatedFrom">Tidpunkt från</label>
        <DatePicker
          inputId="dataExportFilterStatusUpdatedFrom"
          date={filter.statusUpdatedFrom}
          onChange={setField('statusUpdatedFrom')}
          className={validationMessages.statusUpdatedFrom ? 'error' : ''}
        />
        {validationMessages.statusUpdatedFrom && (
          <FormFeedback style={{ display: 'block' }}>{validationMessages.statusUpdatedFrom}</FormFeedback>
        )}
      </Field>
      <Field>
        <label htmlFor="dataExportFilterStatusUpdatedTo">Tidpunkt till</label>
        <DatePicker
          inputId="dataExportFilterStatusUpdatedTo"
          date={filter.statusUpdatedTo}
          onChange={setField('statusUpdatedTo')}
          className={validationMessages.statusUpdatedTo ? 'error' : ''}
        />
        {validationMessages.statusUpdatedTo && (
          <FormFeedback style={{ display: 'block' }}>{validationMessages.statusUpdatedTo}</FormFeedback>
        )}
      </Field>
      <Field>
        <label htmlFor="dataExportFilterCreatedFrom">Skapad från</label>
        <DatePicker
          inputId="dataExportFilterCreatedFrom"
          date={filter.createdFrom}
          onChange={setField('createdFrom')}
          className={validationMessages.createdFrom ? 'error' : ''}
        />
        {validationMessages.createdFrom && <FormFeedback style={{ display: 'block' }}>{validationMessages.createdFrom}</FormFeedback>}
      </Field>
      <Field>
        <label htmlFor="dataExportFilterCreatedTo">Skapad till</label>
        <DatePicker
          inputId="dataExportFilterCreatedTo"
          date={filter.createdTo}
          onChange={setField('createdTo')}
          className={validationMessages.createdTo ? 'error' : ''}
        />
        {validationMessages.createdTo && <FormFeedback style={{ display: 'block' }}>{validationMessages.createdTo}</FormFeedback>}
      </Field>
      <Actions>
        <Button id="dataExportFilterApply" color="primary" onClick={applyFilter}>
          Filtrera
        </Button>
        <Button id="dataExportFilterReset" color="default" onClick={resetFilter}>
          Återställ
        </Button>
      </Actions>
    </FilterContainer>
  )
}

export default DataExportFilter
