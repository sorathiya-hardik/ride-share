"use client";

import { useState, useCallback } from "react";
import { z } from "zod";

interface FormState<T> {
  values: T;
  errors: Partial<Record<keyof T, string>>;
  touched: Partial<Record<keyof T, boolean>>;
  isSubmitting: boolean;
  isValid: boolean;
}

interface UseFormValidationOptions<T> {
  initialValues: T;
  schema: z.ZodSchema<T>;
  onSubmit: (values: T) => Promise<void> | void;
  validateOnBlur?: boolean;
}

export function useFormValidation<T extends Record<string, unknown>>({
  initialValues,
  schema,
  onSubmit,
  validateOnBlur = true,
}: UseFormValidationOptions<T>) {
  const [formState, setFormState] = useState<FormState<T>>({
    values: initialValues,
    errors: {},
    touched: {},
    isSubmitting: false,
    isValid: false,
  });

  const validateField = useCallback(
    (field: keyof T, value: unknown) => {
      try {
        // Validate the entire form with the updated field value
        // This ensures field interdependencies are respected
        const testValues = { ...formState.values, [field]: value };
        schema.parse(testValues);
        return null; // No error for this field
      } catch (error) {
        if (error instanceof z.ZodError) {
          // Find error specific to this field
          const fieldError = error.issues.find((err) => err.path[0] === field);
          return fieldError?.message || null;
        }
        return "Validation error";
      }
    },
    [schema, formState.values],
  );

  const validateForm = useCallback(() => {
    try {
      schema.parse(formState.values);
      setFormState((prev) => ({ ...prev, errors: {}, isValid: true }));
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errors: Partial<Record<keyof T, string>> = {};
        error.issues.forEach((err) => {
          const field = err.path[0] as keyof T;
          if (field && !errors[field]) {
            errors[field] = err.message;
          }
        });
        setFormState((prev) => ({ ...prev, errors, isValid: false }));
        return false;
      }
      return false;
    }
  }, [formState.values, schema]);

  const handleChange = useCallback(
    (field: keyof T, value: unknown) => {
      setFormState((prev) => {
        const newValues = { ...prev.values, [field]: value };

        // If field was touched and has error, revalidate on change for real-time correction
        if (prev.touched[field] && prev.errors[field]) {
          const error = validateField(field, value);
          return {
            ...prev,
            values: newValues,
            errors: { ...prev.errors, [field]: error || undefined },
          };
        }

        return { ...prev, values: newValues };
      });
    },
    [validateField],
  );

  const handleBlur = useCallback(
    (field: keyof T) => {
      if (!validateOnBlur) return;

      setFormState((prev) => {
        const error = validateField(field, prev.values[field]);
        return {
          ...prev,
          touched: { ...prev.touched, [field]: true },
          errors: {
            ...prev.errors,
            [field]: error || undefined,
          },
        };
      });
    },
    [validateField, validateOnBlur],
  );

  const handleSubmit = useCallback(
    async (e?: React.FormEvent) => {
      e?.preventDefault();

      // Mark all fields as touched
      const allTouched = Object.keys(formState.values).reduce(
        (acc, key) => ({ ...acc, [key]: true }),
        {} as Partial<Record<keyof T, boolean>>,
      );

      setFormState((prev) => ({
        ...prev,
        touched: allTouched,
        isSubmitting: true,
      }));

      if (validateForm()) {
        try {
          await onSubmit(formState.values);
        } catch (error) {
          console.error("Form submission error:", error);
        } finally {
          setFormState((prev) => ({ ...prev, isSubmitting: false }));
        }
      } else {
        setFormState((prev) => ({ ...prev, isSubmitting: false }));
      }
    },
    [formState.values, validateForm, onSubmit],
  );

  const resetForm = useCallback(() => {
    setFormState({
      values: initialValues,
      errors: {},
      touched: {},
      isSubmitting: false,
      isValid: false,
    });
  }, [initialValues]);

  return {
    values: formState.values,
    errors: formState.errors,
    touched: formState.touched,
    isSubmitting: formState.isSubmitting,
    isValid: formState.isValid,
    handleChange,
    handleBlur,
    handleSubmit,
    resetForm,
    setFieldValue: handleChange,
    setFieldError: (field: keyof T, error: string) => {
      setFormState((prev) => ({
        ...prev,
        errors: { ...prev.errors, [field]: error },
      }));
    },
  };
}
