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
package se.inera.intyg.intygsadmin.web.controller;

import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.LocalDate;
import java.util.Collections;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import se.inera.intyg.intygsadmin.web.controller.dto.CreateDataExportDTO;
import se.inera.intyg.intygsadmin.web.controller.dto.DataExportFilter;
import se.inera.intyg.intygsadmin.web.integration.model.in.DataExportResponse;
import se.inera.intyg.intygsadmin.web.service.TerminationService;

@ExtendWith(MockitoExtension.class)
class DataExportControllerTest {

  @Mock private TerminationService terminationService;

  @InjectMocks private DataExportController dataExportController;

  @Test
  void listDataExports() {
    final var pageable = PageRequest.of(0, 10, Sort.unsorted());
    final var page = new PageImpl<DataExportResponse>(Collections.emptyList(), pageable, 0);
    final var filter = new DataExportFilter(null, null, null, null, null);
    when(terminationService.getDataExports(filter, pageable)).thenReturn(page);

    assertNotNull(dataExportController.listDataExports(null, null, null, null, null, pageable));

    verify(terminationService, times(1)).getDataExports(filter, pageable);
  }

  @Test
  void listDataExportsPassesTheFilterOn() {
    final var pageable = PageRequest.of(0, 10, Sort.unsorted());
    final var page = new PageImpl<DataExportResponse>(Collections.emptyList(), pageable, 0);
    final var createdFrom = LocalDate.parse("2026-11-01");
    final var createdTo = LocalDate.parse("2026-11-30");
    final var statusUpdatedFrom = LocalDate.parse("2026-11-10");
    final var statusUpdatedTo = LocalDate.parse("2026-11-20");
    final var filter =
        new DataExportFilter("Skapad", createdFrom, createdTo, statusUpdatedFrom, statusUpdatedTo);
    when(terminationService.getDataExports(filter, pageable)).thenReturn(page);

    assertNotNull(
        dataExportController.listDataExports(
            "Skapad", createdFrom, createdTo, statusUpdatedFrom, statusUpdatedTo, pageable));

    verify(terminationService, times(1)).getDataExports(filter, pageable);
  }

  @Test
  void createDataExport() {
    CreateDataExportDTO createDataExportDTO = new CreateDataExportDTO();
    when(terminationService.createDataExport(createDataExportDTO))
        .thenReturn(new DataExportResponse());

    assertNotNull(dataExportController.createDataExport(createDataExportDTO));

    verify(terminationService, times(1)).createDataExport(createDataExportDTO);
  }

  @Test
  void changeDataExport() {
    final var dataExportResponse = new DataExportResponse();
    when(terminationService.updateDataExport(dataExportResponse)).thenReturn(dataExportResponse);

    assertNotNull(dataExportController.updateDataExport(dataExportResponse));

    verify(terminationService, times(1)).updateDataExport(dataExportResponse);
  }

  @Test
  void eraseDataExport() {
    String terminationId = "201d403d-7bcb-4017-a529-0309bb6693a2";
    String responseStatus = "Avslutad";
    when(terminationService.eraseDataExport(terminationId)).thenReturn(responseStatus);

    assertNotNull(dataExportController.eraseDataExport(terminationId));

    verify(terminationService, times(1)).eraseDataExport(terminationId);
  }

  @Test
  void resendDataExportKey() {
    String terminationId = "201d403d-7bcb-4017-a529-0309bb6693a2";
    String responseStatus = "Kryptonyckel skickad igen";
    when(terminationService.resendDataExportKey(terminationId)).thenReturn(responseStatus);

    assertNotNull(dataExportController.resendDataExportKey(terminationId));

    verify(terminationService, times(1)).resendDataExportKey(terminationId);
  }
}
