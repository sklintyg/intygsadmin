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
package se.inera.intyg.intygsadmin.web.integration.model.in;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalDateTime;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import se.inera.intyg.intygsadmin.web.config.ObjectMapperConfig;
import tools.jackson.databind.json.JsonMapper;

class DataExportResponseJsonTest {

  private static final String TERMINATION_WITH_STATUS_UPDATED =
      """
      {"terminationId":"550e8400-e29b-41d4-a716-446655440000","created":"2025-01-15 10:00:00",\
      "status":"Kryptonyckel skickad","statusUpdated":"2025-01-16 09:30:00"}""";

  private static final String TERMINATION_WITHOUT_STATUS_UPDATED =
      """
      {"terminationId":"550e8400-e29b-41d4-a716-446655440000","created":"2025-01-15 10:00:00",\
      "status":"Kryptonyckel skickad"}""";

  private JsonMapper jsonMapper;

  @BeforeEach
  void setUp() {
    final var builder = JsonMapper.builder();
    new ObjectMapperConfig().jsonCustomizer().customize(builder);
    jsonMapper = builder.build();
  }

  @Test
  void shouldReadStatusUpdatedInTheFormatTheTerminationServiceSends() {
    final var dataExport =
        jsonMapper.readValue(TERMINATION_WITH_STATUS_UPDATED, DataExportResponse.class);

    assertEquals(LocalDateTime.parse("2025-01-16T09:30:00"), dataExport.getStatusUpdated());
  }

  @Test
  void shouldLeaveStatusUpdatedEmptyWhenTheTerminationServiceDoesNotSendIt() {
    final var dataExport =
        jsonMapper.readValue(TERMINATION_WITHOUT_STATUS_UPDATED, DataExportResponse.class);

    assertNull(dataExport.getStatusUpdated());
  }

  @Test
  void shouldWriteStatusUpdatedInTheSameFormatAsCreated() {
    final var dataExport = new DataExportResponse();
    dataExport.setStatusUpdated(LocalDateTime.parse("2025-01-16T09:30:00"));

    final var json = jsonMapper.writeValueAsString(dataExport);

    assertTrue(json.contains("\"statusUpdated\":\"2025-01-16 09:30:00\""), json);
  }
}
