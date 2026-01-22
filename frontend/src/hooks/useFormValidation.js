import { useState } from 'react'

export function useFormValidation(initialValues = {}, validationRules = {}) {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})

  const validate = (name, value) => {
    const rule = validationRules[name]
    if (!rule) return ''

    if (rule.required && !value?.trim()) {
      return rule.requiredMessage || `${name} is required`
    }

    if (rule.minLength && value?.length < rule.minLength) {
      return rule.minLengthMessage || `${name} must be at least ${rule.minLength} characters`
    }

    if (rule.maxLength && value?.length > rule.maxLength) {
      return rule.maxLengthMessage || `${name} must be less than ${rule.maxLength} characters`
    }

    if (rule.pattern && value && !rule.pattern.test(value)) {
      return rule.patternMessage || `${name} format is invalid`
    }

    if (rule.custom && value) {
      const customError = rule.custom(value)
      if (customError) return customError
    }

    return ''
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    const newValue = type === 'checkbox' ? checked : value
    
    setValues({ ...values, [name]: newValue })
    
    // Clear error when user starts typing
    if (errors[name] && touched[name]) {
      const error = validate(name, newValue)
      setErrors({ ...errors, [name]: error })
    }
  }

  const handleBlur = (e) => {
    const { name, value } = e.target
    setTouched({ ...touched, [name]: true })
    const error = validate(name, value)
    setErrors({ ...errors, [name]: error })
  }

  const validateAll = () => {
    const newErrors = {}
    const newTouched = {}
    
    Object.keys(validationRules).forEach((name) => {
      newTouched[name] = true
      const error = validate(name, values[name])
      if (error) {
        newErrors[name] = error
      }
    })
    
    setTouched(newTouched)
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const reset = () => {
    setValues(initialValues)
    setErrors({})
    setTouched({})
  }

  return {
    values,
    errors,
    touched,
    handleChange,
    handleBlur,
    validateAll,
    reset,
    setValues,
    setErrors
  }
}
