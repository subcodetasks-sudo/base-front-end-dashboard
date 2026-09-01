# Forms — react-hook-form + zod

Stack: `react-hook-form` + `zod` + `@hookform/resolvers/zod`, rendered with the
`@/components/ui/field` primitives (`Field`, `FieldGroup`, `FieldLabel`,
`FieldError`) and `@/components/ui/input` / `select` / `checkbox` / `textarea`.
Reference implementation: `features/auth/components/login-form.tsx`.

## 1. Schema
- One `zod` schema per form, colocated with the form component (or in the
  feature's `schemas/` if reused).
- Validation messages are **translation keys**. Because `t` is needed, build the
  schema inside the component with `useMemo(() => z.object({…}), [t])` — or take a
  `t` argument in a `makeXSchema(t)` factory.
- Derive the value type: `type XValues = z.infer<typeof schema>` — don't hand-write
  a parallel `type`.
- Keep client schema in sync with what the API accepts (Check-Before-Type,
  @architecture.md §4).

## 2. Wiring
- `useForm<XValues>({ resolver: zodResolver(schema), defaultValues })` — always
  pass complete `defaultValues` (controlled inputs, no `undefined`).
- Native inputs: `{...register("field")}`. Composite/controlled UI primitives
  (Checkbox, Select, DatePicker, Combobox): wrap in `<Controller>`.
- Each field: `<Field data-invalid={!!errors.x}>` + `<FieldLabel htmlFor>` +
  input with `aria-invalid={!!errors.x}` + `<FieldError errors={[errors.x]} />`.
- `<form onSubmit={handleSubmit(onSubmit)} noValidate>`.

## 3. Submit & Mutation
- Submit calls a React Query `useMutation` (@react-query.md §5). The form does not
  `fetch` directly.
- Disable the submit button while `isSubmitting || mutation.isPending`; show a
  spinner/label change.
- **On success:** a local `toast.success(t(...))` is allowed here (direct response
  to a user action), then reset/redirect/close and invalidate affected queries.
- **On error:** the global `MutationCache` handler shows the generic error toast.
  The form additionally maps field-level errors (see §4).

## 4. Server Validation Errors
- Expect the API to return field errors (e.g. `422 { errors: { email: ["taken"] }}`).
- In the mutation's `onError`, translate that envelope into
  `setError("email", { message: t(...) ?? serverMessage })` so errors render
  inline on the right fields.
- A form-level (non-field) error goes to a `<FieldError>` at the top of the form,
  not only a toast.

## 5. UX Rules
- Free-text-heavy filters are **not** forms — they're URL state (@dashboard.md §4).
- Multi-step / long forms: split into sections, validate per step with
  `trigger(fieldNames)`.
- Warn on navigate-away when `formState.isDirty` for destructive-loss forms.
- RTL: use `pe-*`/`ps-*` for input padding (e.g. password reveal button), logical
  positioning for adornments.
- Every label, placeholder, helper text, and option label is a translation key.
