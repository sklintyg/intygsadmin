/*
 * Copyright (C) 2026 Inera AB (http://www.inera.se)
 *
 * This file is part of sklintyg (https://github.com/sklintyg).
 *
 * sklintyg is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * sklintyg is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program.  If not, see <http://www.gnu.org/licenses/>.
 */
package se.inera.intyg.intygsadmin.web.controller.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import se.inera.intyg.intygsadmin.web.integration.model.in.DataExportResponse;

/**
 * Narrows the list of data exports. Every criterion is optional and they are combined, so a data
 * export is kept only when it satisfies all that are given.
 *
 * @param status the exact status to keep, e.g. "Skapad"; null or blank keeps every status.
 * @param createdFrom the first day of creation to keep; null leaves the range open at the start.
 * @param createdTo the last day of creation to keep, inclusive; null leaves the range open at the
 *     end.
 * @param statusUpdatedFrom the first day the current status was set to keep; null leaves the range
 *     open at the start.
 * @param statusUpdatedTo the last day the current status was set to keep, inclusive; null leaves
 *     the range open at the end. A data export whose status time is not known is dropped whenever
 *     either end is given.
 */
public record DataExportFilter(
    String status,
    LocalDate createdFrom,
    LocalDate createdTo,
    LocalDate statusUpdatedFrom,
    LocalDate statusUpdatedTo) {

  public boolean matches(DataExportResponse dataExport) {
    return matchesStatus(dataExport)
        && matchesCreated(dataExport)
        && matchesStatusUpdated(dataExport);
  }

  private boolean matchesStatus(DataExportResponse dataExport) {
    return status == null || status.isBlank() || status.equals(dataExport.getStatus());
  }

  private boolean matchesCreated(DataExportResponse dataExport) {
    return withinDays(dataExport.getCreated(), createdFrom, createdTo);
  }

  private boolean matchesStatusUpdated(DataExportResponse dataExport) {
    return withinDays(dataExport.getStatusUpdated(), statusUpdatedFrom, statusUpdatedTo);
  }

  /** Whether the day of the time lies in the inclusive range; an unknown time is in no range. */
  private static boolean withinDays(LocalDateTime time, LocalDate from, LocalDate to) {
    if (from == null && to == null) {
      return true;
    }

    if (time == null) {
      return false;
    }

    final var date = time.toLocalDate();
    return (from == null || !date.isBefore(from)) && (to == null || !date.isAfter(to));
  }
}
