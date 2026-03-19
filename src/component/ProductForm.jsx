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
                  <label className="formField">
                    <span className="formLabel">Name</span>
                    <input
                      className="formInput"
                      type="text"
                      {...register('name')}
                      placeholder="Product name"
                      disabled={isLoading || isSubmitting}
                    />
                    {errors.name && <span className="formError">{errors.name.message}</span>}
                  </label>

                  <label className="formField">
                    <span className="formLabel">Price (£)</span>
                    <input
                      className="formInput"
                      type="number"
                      step="0.01"
                      min="0"
                      {...register('price')}
                      disabled={isLoading || isSubmitting}
                    />
                    {errors.price && <span className="formError">{errors.price.message}</span>}
                  </label>

                  <label className="formField">
                    <span className="formLabel">Color</span>
                    <input
                      className="formInput"
                      type="text"
                      {...register('color')}
                      placeholder="e.g. Red"
                      disabled={isLoading || isSubmitting}
                    />
                    {errors.color && <span className="formError">{errors.color.message}</span>}
                  </label>

                  <label className="formField formFieldWide">
                    <span className="formLabel">Image URL</span>
                    <input
                      className="formInput"
                      type="url"
                      {...register('image')}
                      placeholder="https://example.com/image.jpg"
                      disabled={isLoading || isSubmitting}
                    />
                    {errors.image && <span className="formError">{errors.image.message}</span>}
                  </label>

                  <label className="formField formFieldWide">
                    <span className="formLabel">Summary</span>
                    <textarea
                      className="formTextarea"
                      rows={4}
                      {...register('summary')}
                      placeholder="Short description"
                      disabled={isLoading || isSubmitting}
                    />
                    {errors.summary && <span className="formError">{errors.summary.message}</span>}
                  </label>
                </div>

                {submitError && (
                  <p className="shopStatus shopStatusError">{submitErrorMessage}</p>
                )}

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
