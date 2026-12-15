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
package se.inera.intyg.intygsadmin.web.util;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class BannerMessageSanitizerTest {

  private static final String LINK_ATTRIBUTES = " rel=\"noopener noreferrer\" target=\"_blank\"";

  @Test
  void shouldKeepPlainTextWithSwedishCharacters() {
    assertEquals(
        "Planerat underhåll i kväll",
        BannerMessageSanitizer.sanitize("Planerat underhåll i kväll"));
  }

  @Test
  void shouldKeepLinkFromEditor() {
    assertEquals(
        "Läs mer <a href=\"https://example.com/info\"" + LINK_ATTRIBUTES + ">här</a>.",
        BannerMessageSanitizer.sanitize(
            "Läs mer <a href=\"https://example.com/info\" target=\"_blank\" rel=\"noopener noreferrer\">här</a>."));
  }

  @Test
  void shouldAddTargetAndRelToLink() {
    assertEquals(
        "<a href=\"https://example.com\"" + LINK_ATTRIBUTES + ">Länk</a>",
        BannerMessageSanitizer.sanitize("<a href=\"https://example.com\">Länk</a>"));
  }

  @Test
  void shouldKeepMailtoLink() {
    assertEquals(
        "<a href=\"mailto:support@example.com\"" + LINK_ATTRIBUTES + ">Kontakta oss</a>",
        BannerMessageSanitizer.sanitize("<a href=\"mailto:support@example.com\">Kontakta oss</a>"));
  }

  @Test
  void shouldKeepLineBreaksWithoutAttributes() {
    assertEquals(
        "Rad ett<br>Rad två",
        BannerMessageSanitizer.sanitize("Rad ett<br class=\"x\" style=\"color: red\">Rad två"));
  }

  @Test
  void shouldRemoveScriptAndItsContent() {
    assertEquals("Text", BannerMessageSanitizer.sanitize("Text<script>alert(1)</script>"));
  }

  @Test
  void shouldRemoveEventHandlersAndDisallowedTags() {
    assertEquals(
        "<a href=\"https://example.com\"" + LINK_ATTRIBUTES + ">Länk</a>",
        BannerMessageSanitizer.sanitize(
            "<a href=\"https://example.com\" onclick=\"alert(1)\">Länk</a><img src=\"x\" onerror=\"alert(1)\">"));
  }

  @Test
  void shouldKeepFormattingWithoutAttributes() {
    assertEquals(
        "<b>fet</b> <i>kursiv</i> <u>under</u> <strong>stark</strong> <em>betonad</em>",
        BannerMessageSanitizer.sanitize(
            "<b style=\"color: red\">fet</b> <i class=\"x\">kursiv</i> <u onclick=\"alert(1)\">under</u>"
                + " <strong>stark</strong> <em>betonad</em>"));
  }

  @Test
  void shouldRemoveOtherTagsButKeepTheirText() {
    assertEquals(
        "FörstaAndra stor",
        BannerMessageSanitizer.sanitize(
            "<div>Första</div><p>Andra <span style=\"font-size: 40px\">stor</span></p>"));
  }

  @ParameterizedTest
  @ValueSource(
      strings = {
        "javascript:alert(1)",
        " JavaScript:alert(1)",
        "data:text/html,<script>alert(1)</script>",
        "vbscript:msgbox(1)",
        "/relative/path"
      })
  void shouldRemoveDisallowedHref(String href) {
    assertEquals(
        "<a" + LINK_ATTRIBUTES + ">Klicka</a>",
        BannerMessageSanitizer.sanitize("<a href=\"" + href + "\">Klicka</a>"));
  }

  @Test
  void shouldEscapeTextThatLooksLikeMarkup() {
    assertEquals("1 &lt; 2 &amp; 3", BannerMessageSanitizer.sanitize("1 &lt; 2 &amp; 3"));
  }

  @Test
  void shouldTrimWhitespace() {
    assertEquals("Text", BannerMessageSanitizer.sanitize("  Text \n"));
  }

  @Test
  void shouldReturnNullForNull() {
    assertNull(BannerMessageSanitizer.sanitize(null));
  }

  @Test
  void shouldGiveVisibleTextWithoutLinkAddressOrFormatting() {
    assertEquals(
        "Läs mer här.",
        BannerMessageSanitizer.visibleText(
            "Läs mer <a href=\"https://example.com/a/very/long/path\"><b>här</b></a>."));
  }

  @Test
  void shouldGiveLineBreakForEachBr() {
    assertEquals("a\n\n\nb", BannerMessageSanitizer.visibleText("a<br><br><br>b"));
  }

  @Test
  void shouldNotKeepSpacesAroundLineBreak() {
    assertEquals("Rad ett\nRad två", BannerMessageSanitizer.visibleText("Rad ett <br> Rad två"));
  }

  @Test
  void shouldGiveEntityAsOneCharacter() {
    assertEquals(3, BannerMessageSanitizer.visibleText("a&nbsp;b").length());
  }

  @Test
  void shouldGiveEmptyTextForNull() {
    assertEquals("", BannerMessageSanitizer.visibleText(null));
  }
}
