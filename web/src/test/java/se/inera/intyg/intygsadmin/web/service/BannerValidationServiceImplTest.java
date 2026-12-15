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
package se.inera.intyg.intygsadmin.web.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.LocalDateTime;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import se.inera.intyg.infra.driftbannerdto.Application;
import se.inera.intyg.infra.driftbannerdto.BannerPriority;
import se.inera.intyg.intygsadmin.persistence.service.BannerPersistenceService;
import se.inera.intyg.intygsadmin.web.controller.dto.BannerDTO;
import se.inera.intyg.intygsadmin.web.controller.dto.ValidationDTO;
import se.inera.intyg.intygsadmin.web.exception.IaErrorCode;
import se.inera.intyg.intygsadmin.web.exception.IaServiceException;
import se.inera.intyg.intygsadmin.web.exception.IaValidationException;

@ExtendWith(MockitoExtension.class)
class BannerValidationServiceImplTest {

  @Mock private BannerPersistenceService bannerPersistenceService;

  @InjectMocks private BannerValidationServiceImpl bannerValidationService;

  @Test
  void testValidation_missingFields() {
    assertFalse(validationErrors(new BannerDTO()).isEmpty());

    // Missing application
    final var missingApplication = getBannerDTO();
    missingApplication.setApplication(null);
    assertEquals(1, validationErrors(missingApplication).size());

    // Missing priority
    final var missingPriority = getBannerDTO();
    missingPriority.setPriority(null);
    assertEquals(1, validationErrors(missingPriority).size());

    // Missing message
    final var missingMessage = getBannerDTO();
    missingMessage.setMessage("");
    assertEquals(1, validationErrors(missingMessage).size());

    // Missing displayFrom
    final var missingDisplayFrom = getBannerDTO();
    missingDisplayFrom.setDisplayFrom(null);
    assertEquals(1, validationErrors(missingDisplayFrom).size());

    // Missing displayTo
    final var missingDisplayTo = getBannerDTO();
    missingDisplayTo.setDisplayTo(null);
    assertEquals(1, validationErrors(missingDisplayTo).size());

    verify(bannerPersistenceService, times(0))
        .countByApplicationAndTime(any(), any(), any(), any());
  }

  @Test
  void testValidation_dates() {
    BannerDTO bannerDTO = getBannerDTO();

    // To before from
    bannerDTO.setDisplayTo(bannerDTO.getDisplayFrom().minusDays(1));
    assertFalse(validationErrors(bannerDTO).isEmpty());

    verify(bannerPersistenceService, times(0))
        .countByApplicationAndTime(any(), any(), any(), any());

    // To before today
    bannerDTO.setDisplayFrom(LocalDateTime.now().minusDays(10));
    bannerDTO.setDisplayTo(LocalDateTime.now().minusDays(2));
    assertFalse(validationErrors(bannerDTO).isEmpty());

    verify(bannerPersistenceService, times(0))
        .countByApplicationAndTime(any(), any(), any(), any());
  }

  @Test
  void testValidation_bannerInInterval() {
    BannerDTO bannerDTO = getBannerDTO();

    when(bannerPersistenceService.countByApplicationAndTime(
            eq(bannerDTO.getApplication()),
            eq(bannerDTO.getDisplayFrom()),
            eq(bannerDTO.getDisplayTo()),
            any()))
        .thenReturn(1L);

    IaServiceException e =
        assertThrows(
            IaServiceException.class, () -> bannerValidationService.validateBanner(bannerDTO));
    assertEquals(IaErrorCode.ALREADY_EXISTS, e.getErrorCode());

    verify(bannerPersistenceService, times(1))
        .countByApplicationAndTime(any(), any(), any(), any());
  }

  @Test
  void testValidation_valid() {
    BannerDTO bannerDTO = getBannerDTO();

    when(bannerPersistenceService.countByApplicationAndTime(
            eq(bannerDTO.getApplication()),
            eq(bannerDTO.getDisplayFrom()),
            eq(bannerDTO.getDisplayTo()),
            any()))
        .thenReturn(0L);

    bannerValidationService.validateBanner(bannerDTO);

    verify(bannerPersistenceService, times(1))
        .countByApplicationAndTime(any(), any(), any(), any());
  }

  @Test
  void testValidation_messageWithMaxLength() {
    BannerDTO bannerDTO = getBannerDTO();
    bannerDTO.setMessage("a".repeat(400));

    bannerValidationService.validateBanner(bannerDTO);

    verify(bannerPersistenceService, times(1))
        .countByApplicationAndTime(any(), any(), any(), any());
  }

  @Test
  void testValidation_messageTooLong() {
    BannerDTO bannerDTO = getBannerDTO();
    bannerDTO.setMessage("a".repeat(401));

    IaValidationException e =
        assertThrows(
            IaValidationException.class, () -> bannerValidationService.validateBanner(bannerDTO));

    assertEquals(1, e.getValidationErrors().size());
    assertEquals("message", e.getValidationErrors().getFirst().getField());
  }

  @Test
  void testValidation_linkAddressNotCountedInLength() {
    BannerDTO bannerDTO = getBannerDTO();
    bannerDTO.setMessage("a".repeat(396) + "<a href=\"https://example.com/a/long/path\">länk</a>");

    bannerValidationService.validateBanner(bannerDTO);

    verify(bannerPersistenceService, times(1))
        .countByApplicationAndTime(any(), any(), any(), any());
  }

  @Test
  void testValidation_lineBreaksCountedInLength() {
    BannerDTO bannerDTO = getBannerDTO();
    bannerDTO.setMessage("a" + "<br>".repeat(400));

    IaValidationException e =
        assertThrows(
            IaValidationException.class, () -> bannerValidationService.validateBanner(bannerDTO));

    assertEquals(1, e.getValidationErrors().size());
    assertEquals("message", e.getValidationErrors().getFirst().getField());
  }

  @Test
  void testValidation_htmlWithMaxLength() {
    BannerDTO bannerDTO = getBannerDTO();
    bannerDTO.setMessage(linkWithHtmlLength(5000));

    bannerValidationService.validateBanner(bannerDTO);

    verify(bannerPersistenceService, times(1))
        .countByApplicationAndTime(any(), any(), any(), any());
  }

  @Test
  void testValidation_htmlTooLong() {
    BannerDTO bannerDTO = getBannerDTO();
    bannerDTO.setMessage(linkWithHtmlLength(5001));

    IaValidationException e =
        assertThrows(
            IaValidationException.class, () -> bannerValidationService.validateBanner(bannerDTO));

    assertEquals(1, e.getValidationErrors().size());
    assertEquals("message", e.getValidationErrors().getFirst().getField());
  }

  private String linkWithHtmlLength(int length) {
    final var start = "<a href=\"https://example.com/";
    final var end = "\">länk</a>";
    return start + "x".repeat(length - start.length() - end.length()) + end;
  }

  @Test
  void testValidation_messageWithoutVisibleText() {
    BannerDTO bannerDTO = getBannerDTO();
    bannerDTO.setMessage("<br>");

    IaValidationException e =
        assertThrows(
            IaValidationException.class, () -> bannerValidationService.validateBanner(bannerDTO));

    assertEquals(1, e.getValidationErrors().size());
    assertEquals("message", e.getValidationErrors().getFirst().getField());
  }

  private List<ValidationDTO> validationErrors(BannerDTO bannerDTO) {
    return assertThrows(
            IaValidationException.class, () -> bannerValidationService.validateBanner(bannerDTO))
        .getValidationErrors();
  }

  private BannerDTO getBannerDTO() {
    BannerDTO bannerDTO = new BannerDTO();
    bannerDTO.setMessage("Hej");
    bannerDTO.setApplication(Application.WEBCERT);
    bannerDTO.setPriority(BannerPriority.HOG);
    bannerDTO.setDisplayFrom(LocalDateTime.now().plusMinutes(1));
    bannerDTO.setDisplayTo(LocalDateTime.now().plusDays(1));

    return bannerDTO;
  }
}
