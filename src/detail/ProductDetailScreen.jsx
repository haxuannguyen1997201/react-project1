import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate, useParams } from 'react-router-dom'
import { useGetProductQuery, useUpdateProductMutation } from '../store/productsApi.js'
import {
  apiProductToFormValues,
  createDefaultProductFormValues,
  formValuesToApiPayload,
  productFormSchema,
} from '../api/productFormModel.js'
import ProductForm from '../component/ProductForm.jsx'

export default function ProductDetailScreen() {
  const navigate = useNavigate()
  const params = useParams()
  const productId = String(params.productId ?? '')

  const { data: product, isLoading, error: loadError } = useGetProductQuery(productId, {
    skip: productId.length === 0,
  })
  const [updateProduct] = useUpdateProductMutation()
  const [submitError, setSubmitError] = useState(null)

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
    if (product) {
      reset(apiProductToFormValues(product))
    }
  }, [product, reset])

  async function onSubmit(values) {
    setSubmitError(null)

    try {
      await updateProduct({ productId, payload: formValuesToApiPayload(values) }).unwrap()
      navigate('/')
    } catch (err) {
      setSubmitError(err)
    }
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
      submitError={submitError}
      submitErrorMessage="Failed to edit product."
      tips={<p className="shopStatus">Edit and click &quot;Edit product&quot; to save.</p>}
    />
  )
}
