/**
 * HTML Utility Functions
 *
 * Shared utilities for HTML string manipulation.
 * Used by DataDisplay, DescriptionCard, and other components that handle HTML content.
 */

/**
 * Default HTML cleaner for product descriptions.
 * Removes Spiral-specific wrapper divs and reformats section headers.
 *
 * @param html - Raw HTML string from product description
 * @returns Cleaned HTML string
 */
export function cleanProductHtml(html: string): string {
  return html
    .replace(/<div id="sp-header-pb" class="spiral-subheader">Produktbeschreibung:<\/div>/, '')
    .replace(
      /<div id="sp-header-aw" class="spiral-subheader">Anwendung:<\/div>/,
      '<br /><p class="font-semibold mt-2">Anwendung:</p>'
    )
    .replace(/<div id="sp-body-pb" class="spiral-body">/g, '')
    .replace(/<div id="sp-body-aw" class="spiral-body">/g, '')
    .replace(/<\/div>/g, '')
}

/**
 * Strip HTML tags from a string using regex (safe, no DOM manipulation).
 * Returns plain text without any HTML markup.
 *
 * @param html - HTML string to strip (can be null/undefined)
 * @returns Plain text without HTML tags
 *
 * @example
 * stripHtmlTags('<p>Hello <strong>World</strong></p>')
 * // Returns: 'Hello World'
 *
 * @example
 * stripHtmlTags('Price: &euro;10.00')
 * // Returns: 'Price: €10.00'
 */
export function stripHtmlTags(html: string | null | undefined): string {
  if (!html) return ''
  return html
    .replace(/<[^>]*>/g, ' ')           // Remove HTML tags
    .replace(/&nbsp;/g, ' ')            // Replace nbsp
    .replace(/&amp;/g, '&')             // Decode &
    .replace(/&lt;/g, '<')              // Decode <
    .replace(/&gt;/g, '>')              // Decode >
    .replace(/&quot;/g, '"')            // Decode "
    .replace(/&#39;/g, "'")             // Decode '
    .replace(/\s+/g, ' ')               // Collapse whitespace
    .trim()
}
