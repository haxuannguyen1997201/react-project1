/**
 * Reusable form field wrapper: label + input/textarea + validation error.
 *
 * Props:
 *  label     - Field label text
 *  error     - Error message string (optional)
 *  className - Extra class appended to the label element (e.g. 'formFieldWide')
 *  children  - The input or textarea element
 */
export default function FormField({ label, error, className, children }) {
  return (
    <label className={['formField', className].filter(Boolean).join(' ')}>
      <span className="formLabel">{label}</span>
      {children}
      {error && <span className="formError">{error}</span>}
    </label>
  )
}
