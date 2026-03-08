import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { createProduct } from '../api/productsApi.js'
import { useNavigate } from 'react-router-dom'
import {
  createDefaultProductFormValues,
  formValuesToApiPayload,
  productFormSchema,
} from '../api/productFormModel.js'
import { useProducts } from '../context/useProducts.js'

export default function AddProductScreen() {
  const navigate = useNavigate()
  const { reloadProducts } = useProducts()
  const [submitError, setSubmitError] = useState(null)

  const defaultValues = useMemo(
    () => createDefaultProductFormValues(),
    []
  )

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(productFormSchema),
    defaultValues,
    mode: 'onSubmit',
  })

  async function onSubmit(values) {
    setSubmitError(null)

    try {
      await createProduct(formValuesToApiPayload(values))
      await reloadProducts()
      navigate('/')
    } catch (err) {
      setSubmitError(err)
    }
  }

  return (
    <div className="shopPage">
      <div className="shopHeader">
        <div className="shopHeaderRow">
          <h1 className="shopTitle">Add product</h1>
          <div className="shopHeaderActions">
            <button type="button" className="secondaryButton" onClick={() => navigate(-1)}>
              Back
            </button>
          </div>
        </div>
      </div>

      <div className="addProductLayout">
        <main className="addProductMain">
          <div className="formCard">
            <form className="productForm" onSubmit={handleSubmit(onSubmit)} noValidate>
              <div className="formGrid">
                <label className="formField">
                  <span className="formLabel">Name</span>
                  <input className="formInput" type="text" {...register('name')} placeholder="Product name" />
                  {errors.name && <span className="formError">{errors.name.message}</span>}
                </label>

                <label className="formField">
                  <span className="formLabel">Price (£)</span>
                  <input className="formInput" type="number" step="0.01" min="0" {...register('price')} />
                  {errors.price && <span className="formError">{errors.price.message}</span>}
                </label>

                <label className="formField">
                  <span className="formLabel">Color</span>
                  <input className="formInput" type="text" {...register('color')} placeholder="e.g. Red" />
                  {errors.color && <span className="formError">{errors.color.message}</span>}
                </label>

                <label className="formField formFieldWide">
                  <span className="formLabel">Image URL</span>
                  <input
                    className="formInput"
                    type="url"
                    {...register('image')}
                    placeholder="https://example.com/image.jpg"
                  />
                  {errors.image && <span className="formError">{errors.image.message}</span>}
                </label>

                <label className="formField formFieldWide">
                  <span className="formLabel">Summary</span>
                  <textarea className="formTextarea" rows={4} {...register('summary')} placeholder="Short description" />
                  {errors.summary && <span className="formError">{errors.summary.message}</span>}
                </label>
              </div>

              {submitError && <p className="shopStatus shopStatusError">Failed to add product.</p>}

              <div className="formActions">
                <button type="button" className="secondaryButton" onClick={() => navigate(-1)} disabled={isSubmitting}>
                  Cancel
                </button>
                <button type="submit" className="primaryButton" disabled={isSubmitting}>
                  {isSubmitting ? 'Saving...' : 'Save product'}
                </button>
              </div>
            </form>
          </div>
        </main>

        <aside className="addProductSidebar" aria-label="Tips">
          <div className="filterCard">
            <h2 className="filterTitle">Tips</h2>
            <div className="addProductTips">
              <p className="shopStatus">Use a public image URL (http/https).</p>
              <p className="shopStatus">Color is used by the filter list.</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
