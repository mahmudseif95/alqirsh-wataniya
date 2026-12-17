/**
 * Prints the dedicated Company Profile layout (<CompanyProfile/>). The attribute switches the print
 * stylesheet from "the website" to "the profile" only for the duration of the print dialog,
 * so a normal Ctrl+P on the site still prints the site.
 */
export function printProfile() {
  document.body.dataset.print = 'profile'
  const done = () => {
    delete document.body.dataset.print
    window.removeEventListener('afterprint', done)
  }
  window.addEventListener('afterprint', done)
  window.print()
}
