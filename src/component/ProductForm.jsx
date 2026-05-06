import FormField from './FormField.jsx'
import FormActions from './FormActions.jsx'

/**
 * Shared form UI used by AddProductScreen and ProductDetailScreen.
 *
 * Props:
 *  title           - Page heading string
 *  register        - react-hook-form register
 *  errors          - react-hook-form formState.errors
 *  isSubmitting    - react-hook-form formState.isSubmitting
 *  onFormSubmit    - Pre-composed submit handler: handleSubmit(onSubmit)
 *  onCancel        - Callback for Back / Cancel buttons
 *  submitLabel     - Label for the submit button (default: 'Save')
 *  submitDisabled  - Extra disabled condition for the submit button (default: false)
 *  isLoading       - Show loading state and disable inputs (default: false)
 *  loadError       - If truthy, hide the form and show an error message (default: null)
 *  submitError     - If truthy, show a submit-error message below the form (default: null)
 *  submitErrorMessage - Text shown when submitError is set
 *  tips            - ReactNode rendered inside the sidebar Tips card
 */
export default function ProductForm({
  title,
  register,
  errors,
  isSubmitting,
  onFormSubmit,
  onCancel,
  submitLabel = 'Save',
  submitDisabled = false,
  isLoading = false,
  loadError = null,
  submitError = null,
  submitErrorMessage = 'Something went wrong.',
  tips,
}) {
  const disabled = isLoading || isSubmitting

  return (
    <div className="shopPage">
      <div className="shopHeader">
        <div className="shopHeaderRow">
          <h1 className="shopTitle">{title}</h1>
          <div className="shopHeaderActions">
            <button type="button" className="secondaryButton" onClick={onCancel}>
              Back
            </button>
          </div>
        </div>
      </div>

      <div className="addProductLayout">
        <main className="addProductMain">
          <div className="formCard">
            {isLoading && <p className="shopStatus">Loading...</p>}
            {loadError && <p className="shopStatus shopStatusError">Failed to load product.</p>}

            {!loadError && (
              <form className="productForm" onSubmit={onFormSubmit} noValidate>
                <div className="formGrid">
                  <FormField label="Name" error={errors.name?.message}>
                    <input
                      className="formInput"
                      type="text"
                      placeholder="Product name"
                      disabled={disabled}
                      {...register('name')}
                    />
                  </FormField>

                  <FormField label="Price (£)" error={errors.price?.message}>
                    <input
                      className="formInput"
                      type="number"
                      step="0.01"
                      min="0"
                      disabled={disabled}
                      {...register('price')}
                    />
                  </FormField>

                  <FormField label="Color" error={errors.color?.message}>
                    <input
                      className="formInput"
                      type="text"
                      placeholder="e.g. Red"
                      disabled={disabled}
                      {...register('color')}
                    />
                  </FormField>

                  <FormField label="Image URL" error={errors.image?.message} className="formFieldWide">
                    <input
                      className="formInput"
                      type="url"
                      placeholder="https://example.com/image.jpg"
                      disabled={disabled}
                      {...register('image')}
                    />
                  </FormField>

                  <FormField label="Summary" error={errors.summary?.message} className="formFieldWide">
                    <textarea
                      className="formTextarea"
                      rows={4}
                      placeholder="Short description"
                      disabled={disabled}
                      {...register('summary')}
                    />
                  </FormField>
                </div>

                {submitError && (
                  <p className="shopStatus shopStatusError">{submitErrorMessage}</p>
                )}

                <FormActions
                  onCancel={onCancel}
                  isSubmitting={isSubmitting}
                  isLoading={isLoading}
                  submitDisabled={submitDisabled}
                  submitLabel={submitLabel}
                />
              </form>
            )}
          </div>
        </main>

        <aside className="addProductSidebar" aria-label="Tips">
          <div className="filterCard">
            <h2 className="filterTitle">Tips</h2>
            <div className="addProductTips">{tips}</div>
          </div>
        </aside>
      </div>
    </div>
  )
}
