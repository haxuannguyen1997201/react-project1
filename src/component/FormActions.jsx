/**
 * Form action buttons: Cancel and Submit.
 *
 * Props:
 *  onCancel      - Callback for the Cancel button
 *  isSubmitting  - Disables both buttons and shows 'Saving...' on submit
 *  isLoading     - Extra disabled condition for the submit button
 *  submitDisabled - Extra disabled condition for the submit button
 *  submitLabel   - Label for the submit button (default: 'Save')
 */
export default function FormActions({
  onCancel,
  isSubmitting,
  isLoading = false,
  submitDisabled = false,
  submitLabel = 'Save',
}) {
  return (
    <div className="formActions">
      <button
        type="button"
        className="secondaryButton"
        onClick={onCancel}
        disabled={isSubmitting}
      >
        Cancel
      </button>
      <button
        type="submit"
        className="primaryButton"
        disabled={isLoading || isSubmitting || submitDisabled}
      >
        {isSubmitting ? 'Saving...' : submitLabel}
      </button>
    </div>
  )
}
