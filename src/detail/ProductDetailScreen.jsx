import { useEffect, useState } from 'react'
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
import ProductForm from '../component/ProductForm.jsx'

export default function ProductDetailScreen() {
  const navigate = useNavigate()
  const params = useParams()
  const productId = String(params.productId ?? '')
  const { onUpdateProduct, reloadProducts } = useProducts()

  const [loadError, setLoadError] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(productFormSchema),
    defaultValues: createDefaultProductFormValues(),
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
    const payload = formValuesToApiPayload(values)
    onUpdateProduct(productId, payload)
    reloadProducts()
    navigate('/')
    // setSubmitError(null)
    // try {
    //   await updateProduct(productId, formValuesToApiPayload(values))
    //   await reloadProducts()
    //   navigate('/')
    // } catch (err) {
    //   setSubmitError(err)
    // }
  }

  function goBack() {
    if (window.history.state?.idx > 0) {
      navigate(-1);
    } else {
      navigate('/');
    }
  }

  return (
    <ProductForm
      title="Product detail"
      register={register}
      errors={errors}
      isSubmitting={isSubmitting}
      onFormSubmit={handleSubmit(onSubmit)}
      onCancel={goBack}
      submitLabel="Edit product"
      submitDisabled={productId.length === 0}
      isLoading={isLoading}
      loadError={loadError}
      submitError={updateProduct.state?.error}
      submitErrorMessage="Failed to edit product."
      tips={<p className="shopStatus">Edit and click &quot;Edit product&quot; to save.</p>}
    />
  )
}
