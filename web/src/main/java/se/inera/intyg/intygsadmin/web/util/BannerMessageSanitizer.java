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

import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.jsoup.nodes.TextNode;
import org.jsoup.safety.Safelist;

/**
 * Banner messages are HTML from the editor; only links, line breaks and the formatting the editor
 * produces (Ctrl+B/I/U) are kept, without other attributes.
 */
public final class BannerMessageSanitizer {

  private static final Safelist SAFELIST =
      new Safelist()
          .addTags("a", "br", "b", "strong", "i", "em", "u")
          .addAttributes("a", "href")
          .addProtocols("a", "href", "http", "https", "mailto")
          .addEnforcedAttribute("a", "target", "_blank")
          .addEnforcedAttribute("a", "rel", "noopener noreferrer");

  private static final Document.OutputSettings OUTPUT_SETTINGS =
      new Document.OutputSettings().prettyPrint(false);

  private static final String LINE_BREAK_PLACEHOLDER = "\u2028";

  private BannerMessageSanitizer() {}

  public static String sanitize(String html) {
    if (html == null) {
      return null;
    }
    return Jsoup.clean(html, "", SAFELIST, OUTPUT_SETTINGS).trim();
  }

  /**
   * The text a reader sees, counted like the editor counts it: whitespace collapsed and each line
   * break as one character.
   */
  public static String visibleText(String html) {
    if (html == null) {
      return "";
    }
    final var body = Jsoup.parseBodyFragment(html).body();
    // text() would collapse line breaks into spaces, so they wait as a placeholder
    body.select("br").forEach(br -> br.replaceWith(new TextNode(LINE_BREAK_PLACEHOLDER)));
    return body.text().replaceAll(" ?" + LINE_BREAK_PLACEHOLDER + " ?", "\n");
  }
}
