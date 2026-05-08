import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from 'react-router-dom'
import { useCreateProductMutation } from '../store/productsApi.js'
import {
  createDefaultProductFormValues,
  formValuesToApiPayload,
  productFormSchema,
} from '../api/productFormModel.js'
import ProductForm from '../component/ProductForm.jsx'

export default function AddProductScreen() {
  const navigate = useNavigate()
  const [createProduct] = useCreateProductMutation()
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
      await createProduct(formValuesToApiPayload(values)).unwrap()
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
      title="Add product"
      register={register}
      errors={errors}
      isSubmitting={isSubmitting}
      onFormSubmit={handleSubmit(onSubmit)}
      onCancel={goBack}
      submitLabel="Save product"
      submitError={submitError}
      submitErrorMessage="Failed to add product."
      tips={
        <>
          <p className="shopStatus">Use a public image URL (http/https).</p>
          <p className="shopStatus">Color is used by the filter list.</p>
        </>
      }
    />
  )
}
