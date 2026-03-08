import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate, useParams } from 'react-router-dom'
import { fetchProduct, updateProduct } from '../api/productsApi.js'
import {
  apiProductToFormValues,
  createDefaultProductFormValues,
  formValuesToApiPayload,
  productFormSchema,
} from '../api/productFormModel.js'
import { useProducts } from '../context/useProducts.js'

export default function ProductDetailScreen() {
  const navigate = useNavigate()
  const params = useParams()
  const productId = String(params.productId ?? '')
  const { reloadProducts } = useProducts()

  const [loadError, setLoadError] = useState(null)
  const [submitError, setSubmitError] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  const defaultValues = useMemo(() => createDefaultProductFormValues(), [])

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(productFormSchema),
    defaultValues,
    mode: 'onSubmit',
  })

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      if (productId.length === 0) {
        setLoadError(new Error('Missing product id'))
        setIsLoading(false)
        return
      }

      try {
        setIsLoading(true)
        setLoadError(null)

        const json = await fetchProduct(productId, { signal: controller.signal })
        reset(apiProductToFormValues(json))
      } catch (err) {
        if (err?.name !== 'AbortError') setLoadError(err)
      } finally {
        setIsLoading(false)
      }
    }

    load()
    return () => controller.abort()
  }, [productId, reset])

  async function onSubmit(values) {
    setSubmitError(null)

    try {
      await updateProduct(productId, formValuesToApiPayload(values))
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
          <h1 className="shopTitle">Product detail</h1>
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
            {isLoading && <p className="shopStatus">Loading...</p>}
            {loadError && <p className="shopStatus shopStatusError">Failed to load product.</p>}

            {!loadError && (
              <form className="productForm" onSubmit={handleSubmit(onSubmit)} noValidate>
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

                {submitError && <p className="shopStatus shopStatusError">Failed to edit product.</p>}

                <div className="formActions">
                  <button
                    type="button"
                    className="secondaryButton"
                    onClick={() => navigate(-1)}
                    disabled={isSubmitting}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="primaryButton"
                    disabled={isLoading || isSubmitting || productId.length === 0}
                  >
                    {isSubmitting ? 'Saving...' : 'Edit product'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </main>

        <aside className="addProductSidebar" aria-label="Tips">
          <div className="filterCard">
            <h2 className="filterTitle">Tips</h2>
            <div className="addProductTips">
              <p className="shopStatus">Edit and click “Edit product” to save.</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
