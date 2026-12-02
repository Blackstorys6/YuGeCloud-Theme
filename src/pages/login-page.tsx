import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight, LoaderCircle, LockKeyhole } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthEmailInput } from '@/components/auth-email-input'
import { AuthPasswordInput } from '@/components/auth-password-input'
import { Button } from '@/components/ui/button'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { useAuth } from '@/features/auth/auth-context'
import { loginSchema, type LoginInput } from '@/lib/api/services/auth'

function getErrorMessage(error: unknown, fallback: string) {
  if (typeof error === 'object' && error !== null) {
    const maybeResponse = 'response' in error
      ? (error as { response?: { data?: { message?: unknown } } }).response
      : undefined
    const responseMessage = maybeResponse?.data?.message
    if (typeof responseMessage === 'string' && responseMessage.trim()) return responseMessage

    const directMessage = 'message' in error ? (error as { message?: unknown }).message : undefined
    if (typeof directMessage === 'string' && directMessage.trim()) return directMessage
  }

  if (error instanceof Error && error.message.trim()) return error.message
  return fallback
}

export function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  })

  const onSubmit = form.handleSubmit(async (values) => {
    setPending(true)
    setError(null)
    try {
      await login(values)
      navigate('/dashboard')
    } catch (err) {
      setError(getErrorMessage(err, '登录失败，请检查接口配置'))
    } finally {
      setPending(false)
    }
  })

  return (
    <form className='flex flex-col gap-5' onSubmit={onSubmit}>
      <FieldGroup className='gap-5 rounded-3xl border border-border/70 bg-card p-5 shadow-sm sm:gap-6 sm:p-6'>
        <div className='flex items-center gap-3 border-b border-border/70 pb-4'>
          <div className='flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary'>
            <LockKeyhole className='size-5' />
          </div>
          <div className='space-y-0.5'>
            <h2 className='font-semibold tracking-tight'>账号登录</h2>
            <p className='text-xs text-muted-foreground'>使用注册邮箱和密码继续</p>
          </div>
        </div>

        <Field>
          <FieldLabel htmlFor='email'>邮箱</FieldLabel>
          <AuthEmailInput id='email' placeholder='you@example.com' autoComplete='email' {...form.register('email')} />
          <FieldError errors={[form.formState.errors.email]} />
        </Field>

        <Field>
          <div className='flex items-center'>
            <FieldLabel htmlFor='password'>密码</FieldLabel>
            <Link to='/forgot-password' className='ml-auto text-sm text-muted-foreground underline-offset-4 hover:text-primary hover:underline'>忘记密码？</Link>
          </div>
          <AuthPasswordInput id='password' placeholder='••••••••' autoComplete='current-password' {...form.register('password')} />
          <FieldError errors={[form.formState.errors.password]} />
        </Field>

        {error ? (
          <FieldError className='rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive'>
            {error}
          </FieldError>
        ) : null}

        <Field>
          <Button
            type='submit'
            className='group w-full rounded-xl shadow-sm transition-all duration-200 hover:shadow-md hover:shadow-primary/15'
            disabled={pending}
          >
            {pending ? <LoaderCircle className='size-4 animate-spin' /> : <ArrowRight className='size-4 transition-transform group-hover:translate-x-1' />}
            {pending ? '登录中…' : '登录账户'}
          </Button>
        </Field>

        <Field>
          <FieldDescription className='text-center'>
            还没有账户？ <Link to='/register' className='font-medium text-primary underline-offset-4 hover:underline'>立即注册</Link>
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  )
}
