import { useQuery } from '@tanstack/react-query'
import {
  ArrowRight,
  Check,
  ChevronDown,
  CircleHelp,
  Cloud,
  Gauge,
  Globe2,
  ShieldCheck,
  Zap,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { BrandLogo } from '@/components/brand-logo'
import { appConfig } from '@/lib/config'
import type { Plan } from '@/lib/api/types'
import { getPublicPlans } from '@/lib/api/services/user'
import { formatBytes, formatCurrency } from '@/lib/format'

const features = [
  {
    icon: Zap,
    title: '高速网络连接',
    description: '注重连接速度与使用体验，提供不同速率档位的套餐选择。',
  },
  {
    icon: Gauge,
    title: '实惠灵活套餐',
    description: '从入门流量到更高流量方案，按自己的实际需求选择，不必为用不到的额度付费。',
  },
  {
    icon: ShieldCheck,
    title: '账户独立管理',
    description: '拥有账户独立管理，可查看套餐、流量使用情况、订单和账户信息。',
  },
  {
    icon: Globe2,
    title: '简洁服务体验',
    description: '套餐信息、账户管理和帮助入口集中展示，常用操作清楚直观。',
  },
]

const faqs = [
  {
    question: '如何选择套餐？',
    answer: '可以根据每月的实际流量需求、套餐速率和价格进行选择，具体内容以页面展示的套餐信息为准。',
  },
  {
    question: '在哪里查看流量使用情况？',
    answer: '注册并登录后，进入用户中心即可查看订阅信息和流量使用情况。',
  },
  {
    question: '如何保护账户安全？',
    answer: '请妥善保管登录凭据，不要与他人共享账户；使用完公共设备后记得退出登录。',
  },
  {
    question: '购买后如何处理订单？',
    answer: '提交订单后，请按照订单页面和站点知识库中的说明完成后续操作。如需帮助，可以联系页面上的客服。',
  },
]

function getPlanPrice(plan: Plan) {
  if (plan.month_price != null) {
    return { price: plan.month_price, suffix: '/ 月' }
  }
  if (plan.onetime_price != null) {
    return { price: plan.onetime_price, suffix: '一次性' }
  }
  if (plan.year_price != null) {
    return { price: plan.year_price, suffix: '/ 年' }
  }
  if (plan.quarter_price != null) {
    return { price: plan.quarter_price, suffix: '/ 季' }
  }
  if (plan.half_year_price != null) {
    return { price: plan.half_year_price, suffix: '/ 半年' }
  }
  return null
}

export function LandingPage() {
  const plansQuery = useQuery({
    queryKey: ['public-plans'],
    queryFn: getPublicPlans,
    staleTime: 60_000,
    retry: 1,
  })

  const plans = (plansQuery.data ?? []).slice(0, 3)

  return (
    <main className='min-h-screen overflow-hidden bg-white text-slate-900'>
      <header className='sticky top-0 z-50 border-b border-slate-200/70 bg-white/85 backdrop-blur-xl'>
        <div className='mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8'>
          <Link to='/' aria-label='返回首页' className='shrink-0'>
            <BrandLogo />
          </Link>

          <nav className='hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex'>
            <a href='#features' className='transition hover:text-violet-700'>产品特点</a>
            <a href='#pricing' className='transition hover:text-violet-700'>套餐价格</a>
            <a href='#advantages' className='transition hover:text-violet-700'>服务优势</a>
            <a href='#faq' className='transition hover:text-violet-700'>常见问题</a>
          </nav>

          <div className='flex items-center gap-2'>
            <Link
              to='/login'
              className='hidden rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 sm:inline-flex'
            >
              登录
            </Link>
            <Link
              to='/register'
              className='inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/20 transition hover:-translate-y-0.5 hover:bg-violet-700'
            >
              免费注册 <ArrowRight className='size-4' />
            </Link>
          </div>
        </div>
      </header>

      <section className='relative isolate'>
        <div className='absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_15%_15%,rgba(196,181,253,0.32),transparent_42%),radial-gradient(ellipse_at_85%_25%,rgba(125,211,252,0.22),transparent_38%),linear-gradient(180deg,#faf9ff_0%,#ffffff_100%)]' />
        <div className='mx-auto grid min-h-[620px] max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[1.08fr_0.92fr] lg:py-28'>
          <div className='max-w-2xl'>
            <h1 className='text-6xl leading-[1.08] font-extrabold tracking-tight text-slate-950 sm:text-7xl lg:text-[88px]'>
              {appConfig.appName}
              <span className='mt-4 block bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-500 bg-clip-text text-3xl font-bold text-transparent sm:text-4xl lg:text-5xl'>
                高速连接 · 实惠之选
              </span>
            </h1>
            <p className='mt-7 max-w-xl text-base leading-8 text-slate-600 sm:text-lg'>
              清晰的套餐信息、便捷的客户端入口与独立的账户管理空间。
              从这里开始了解 {appConfig.appName}。
            </p>
            <div className='mt-9 flex flex-wrap items-center gap-3'>
              <Link
                to='/dashboard'
                className='inline-flex h-12 items-center gap-2 rounded-xl bg-violet-600 px-6 text-sm font-semibold text-white shadow-xl shadow-violet-600/20 transition hover:-translate-y-0.5 hover:bg-violet-700'
              >
                立即开始 <ArrowRight className='size-4' />
              </Link>
              <a
                href='#pricing'
                className='inline-flex h-12 items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-violet-200 hover:bg-violet-50'
              >
                查看套餐
              </a>
            </div>
            <div className='mt-10 flex flex-wrap gap-x-7 gap-y-3 text-sm text-slate-500'>
              <span className='inline-flex items-center gap-2'><Check className='size-4 text-emerald-500' /> 套餐价格清晰透明</span>
              <span className='inline-flex items-center gap-2'><Check className='size-4 text-emerald-500' /> 账户独立管理</span>
            </div>
          </div>

          <div className='relative mx-auto w-full max-w-[510px]'>
            <div className='absolute -inset-8 rounded-[3rem] bg-gradient-to-br from-violet-300/40 via-indigo-200/30 to-sky-200/40 blur-3xl' />
            <div className='relative rounded-[2rem] border border-white/80 bg-white/75 p-4 shadow-[0_30px_100px_-35px_rgba(79,70,229,0.35)] backdrop-blur-xl sm:p-6'>
              <div className='flex items-center justify-between border-b border-slate-100 pb-5'>
                <div>
                  <div className='text-sm font-semibold text-slate-900'>服务概览</div>
                  <div className='mt-1 text-xs text-slate-400'>你的服务入口，一目了然</div>
                </div>
                <div className='flex size-10 items-center justify-center rounded-2xl bg-violet-100 text-violet-700'>
                  <Cloud className='size-5' />
                </div>
              </div>
              <div className='mt-5 grid grid-cols-2 gap-3'>
                <Link to='/#pricing' className='block rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 p-5 text-white transition hover:-translate-y-1 hover:shadow-lg'>
                  <Zap className='size-5 opacity-80' />
                  <div className='mt-8 text-lg font-semibold'>套餐中心</div>
                  <div className='mt-1 text-xs text-violet-100'>查看可选方案</div>
                </Link>
                <Link to='/dashboard' className='block rounded-2xl bg-slate-50 p-5 text-slate-800 transition hover:-translate-y-1 hover:shadow-lg'>
                  <Gauge className='size-5 text-violet-600' />
                  <div className='mt-8 text-lg font-semibold'>使用情况</div>
                  <div className='mt-1 text-xs text-slate-400'>账户数据管理</div>
                </Link>
                <Link to='/#advantages' className='block rounded-2xl bg-slate-50 p-5 text-slate-800 transition hover:-translate-y-1 hover:shadow-lg'>
                  <div className='flex size-5 items-center justify-center text-violet-600'><Zap className='size-5' /></div>
                  <div className='mt-8 text-lg font-semibold'>高速连接</div>
                  <div className='mt-1 text-xs text-slate-400'>多档速率灵活选择</div>
                </Link>
                <Link to='/#faq' className='block rounded-2xl bg-slate-50 p-5 text-slate-800 transition hover:-translate-y-1 hover:shadow-lg'>
                  <CircleHelp className='size-5 text-violet-600' />
                  <div className='mt-8 text-lg font-semibold'>帮助与支持</div>
                  <div className='mt-1 text-xs text-slate-400'>查看常见问题</div>
                </Link>
              </div>
              <Link to='/dashboard' className='mt-4 flex items-center gap-3 rounded-2xl border border-violet-100 bg-violet-50/70 p-4 transition hover:-translate-y-0.5 hover:shadow-md'>
                <div className='flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-violet-600 shadow-sm'>
                  <ShieldCheck className='size-5' />
                </div>
                <div>
                  <div className='text-sm font-semibold text-slate-800'>账户管理入口</div>
                  <div className='mt-1 text-xs text-slate-500'>登录后查看你的个人服务信息</div>
                </div>
                <ArrowRight className='ml-auto size-4 text-violet-500' />
              </Link>
            </div>
            <div className='absolute -right-3 -bottom-5 hidden rounded-2xl border border-white bg-white px-4 py-3 shadow-xl sm:block'>
              <div className='flex items-center gap-2 text-sm font-semibold text-slate-700'>
                <span className='size-2 rounded-full bg-emerald-500' />
                简洁 · 清晰 · 易用
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id='features' className='scroll-mt-24 px-5 py-24 sm:px-8'>
        <div className='mx-auto max-w-7xl'>
          <div className='mx-auto max-w-2xl text-center'>
            <div className='text-sm font-bold tracking-[0.18em] text-violet-600'>FEATURES</div>
            <h2 className='mt-4 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl'>把常用功能放在一起</h2>
            <p className='mt-4 text-base leading-7 text-slate-500'>从了解套餐到管理账户，常用入口清晰呈现。</p>
          </div>
          <div className='mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4'>
            {features.map((feature) => {
              const Icon = feature.icon
              return (
                <article key={feature.title} className='group rounded-3xl border border-slate-200/80 bg-white p-7 shadow-[0_8px_30px_-22px_rgba(15,23,42,0.2)] transition duration-300 hover:-translate-y-1 hover:border-violet-200 hover:shadow-xl hover:shadow-violet-100/60'>
                  <div className='flex size-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-600 transition group-hover:bg-violet-600 group-hover:text-white'>
                    <Icon className='size-5' />
                  </div>
                  <h3 className='mt-6 text-lg font-bold text-slate-900'>{feature.title}</h3>
                  <p className='mt-3 text-sm leading-7 text-slate-500'>{feature.description}</p>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section id='pricing' className='scroll-mt-24 bg-slate-50 px-5 py-24 sm:px-8'>
        <div className='mx-auto max-w-7xl'>
          <div className='flex flex-col justify-between gap-5 sm:flex-row sm:items-end'>
            <div>
              <div className='text-sm font-bold tracking-[0.18em] text-violet-600'>PLANS</div>
              <h2 className='mt-4 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl'>选择适合自己的套餐</h2>
              <p className='mt-4 text-base text-slate-500'>真实套餐与价格直接读取服务端数据，选择适合自己的流量和速率。</p>
            </div>
            <Link to='/login' className='inline-flex items-center gap-2 text-sm font-semibold text-violet-700 hover:text-violet-900'>
              前往用户中心 <ArrowRight className='size-4' />
            </Link>
          </div>

          {plansQuery.isPending ? (
            <div className='mt-12 grid gap-5 md:grid-cols-3'>
              {[1, 2, 3].map((item) => <div key={item} className='h-64 animate-pulse rounded-3xl border border-slate-200 bg-white' />)}
            </div>
          ) : plansQuery.isError ? (
            <div className='mt-10 rounded-3xl border border-slate-200 bg-white p-8 text-center'>
              <p className='font-semibold text-slate-800'>套餐信息暂时不可用</p>
              <p className='mt-2 text-sm text-slate-500'>请检查网络后重试，或稍后再来查看。</p>
              <button onClick={() => plansQuery.refetch()} className='mt-5 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700'>重新加载</button>
            </div>
          ) : plans.length === 0 ? (
            <div className='mt-10 rounded-3xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500'>当前暂无可展示的套餐。</div>
          ) : (
            <div className='mt-12 grid items-stretch gap-5 md:grid-cols-2 lg:grid-cols-3'>
              {plans.map((plan, index) => {
                const price = getPlanPrice(plan)
                return (
                  <article key={plan.id} className={`relative flex flex-col rounded-3xl border bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-xl ${index === 1 ? 'border-violet-300 ring-2 ring-violet-100' : 'border-slate-200'}`}>
                    {plan.name.includes('基础') && <div className='absolute -top-3 left-7 rounded-full bg-violet-600 px-3 py-1 text-xs font-semibold text-white'>热门推荐</div>}
                    <div className='text-sm font-semibold text-violet-700'>{plan.name}</div>
                    <div className='mt-5 flex items-baseline gap-2'>
                      {price ? (
                        <>
                          <span className='text-4xl font-bold tracking-tight text-slate-950'>{formatCurrency(price.price)}</span>
                          <span className='text-sm text-slate-400'>{price.suffix}</span>
                        </>
                      ) : <span className='text-2xl font-bold text-slate-900'>请查看详情</span>}
                    </div>
                    <div className='mt-3 text-sm text-slate-500'>流量额度：{formatBytes(plan.transfer_enable)}</div>
                    {plan.content && <p className='mt-5 min-h-12 text-sm leading-6 text-slate-500'>{plan.content}</p>}
                    <div className='mt-6 border-t border-slate-100 pt-5'>
                      <div className='flex items-center gap-2 text-sm text-slate-600'><Check className='size-4 text-emerald-500' /> 套餐信息以服务端为准</div>
                    </div>
                    <Link to='/register' className='mt-7 inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 transition hover:border-violet-200 hover:bg-violet-50'>
                      立即注册 <ArrowRight className='size-4' />
                    </Link>
                  </article>
                )
              })}
            </div>
          )}
          <p className='mt-6 text-center text-xs leading-6 text-slate-400'>套餐价格和可选周期以服务端实时展示为准。</p>
        </div>
      </section>

      <section id='advantages' className='scroll-mt-24 px-5 py-24 sm:px-8'>
        <div className='mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-950 p-8 text-white sm:p-12 lg:p-16'>
          <div className='max-w-2xl'>
            <div className='text-sm font-bold tracking-[0.18em] text-violet-300'>WHY YUGE CLOUD</div>
            <h2 className='mt-4 text-3xl font-bold tracking-tight sm:text-4xl'>让连接更快速，让选择更简单</h2>
            <p className='mt-4 text-sm leading-7 text-slate-300 sm:text-base'>屿哥云注重速度、价格与日常使用体验。套餐档位清晰，费用一目了然，用户可以通过独立账户管理自己的服务。</p>
          </div>
          <div className='mt-10 grid gap-4 sm:grid-cols-3'>
            <div className='rounded-2xl border border-white/10 bg-white/10 p-6'>
              <Zap className='size-7 text-violet-300' />
              <h3 className='mt-5 text-lg font-bold'>高速体验</h3>
              <p className='mt-2 text-sm leading-6 text-slate-300'>提供不同速率档位，按套餐规格选择适合自己的连接体验。</p>
            </div>
            <div className='rounded-2xl border border-white/10 bg-white/10 p-6'>
              <Gauge className='size-7 text-violet-300' />
              <h3 className='mt-5 text-lg font-bold'>低价灵活</h3>
              <p className='mt-2 text-sm leading-6 text-slate-300'>多种流量套餐可选，从基础需求到更高用量都有对应方案。</p>
            </div>
            <div className='rounded-2xl border border-white/10 bg-white/10 p-6'>
              <ShieldCheck className='size-7 text-violet-300' />
              <h3 className='mt-5 text-lg font-bold'>账户管理</h3>
              <p className='mt-2 text-sm leading-6 text-slate-300'>独立账户查看套餐、流量和订单，管理信息更加清晰。</p>
            </div>
          </div>
        </div>
      </section>

      <section id='faq' className='scroll-mt-24 bg-slate-50 px-5 py-24 sm:px-8'>
        <div className='mx-auto max-w-3xl'>
          <div className='text-center'>
            <div className='text-sm font-bold tracking-[0.18em] text-violet-600'>FAQ</div>
            <h2 className='mt-4 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl'>常见问题</h2>
            <p className='mt-4 text-sm text-slate-500'>这里整理了使用网站时常见的几个问题。</p>
          </div>
          <div className='mt-12 space-y-3'>
            {faqs.map((faq) => (
              <details key={faq.question} className='group rounded-2xl border border-slate-200 bg-white px-6 py-5 open:border-violet-200 open:shadow-sm'>
                <summary className='flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-slate-800'>
                  {faq.question}
                  <ChevronDown className='size-4 shrink-0 text-slate-400 transition group-open:rotate-180' />
                </summary>
                <p className='mt-4 border-t border-slate-100 pt-4 text-sm leading-7 text-slate-500'>{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <footer className='border-t border-slate-200 bg-white px-5 py-10 sm:px-8'>
        <div className='mx-auto flex max-w-7xl flex-col gap-7 sm:flex-row sm:items-center sm:justify-between'>
          <div>
            <BrandLogo />
            <p className='mt-3 text-xs text-slate-400'>高速连接 · 实惠套餐 · 简洁服务</p>
          </div>
          <div className='flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-500'>
            <Link to='/login' className='hover:text-violet-700'>登录</Link>
            <Link to='/register' className='hover:text-violet-700'>注册</Link>
            <Link to='/forgot-password' className='hover:text-violet-700'>找回密码</Link>
            <a href={appConfig.support.qqUrl} target='_blank' rel='noreferrer' className='hover:text-violet-700'>QQ 客服</a>
          </div>
        </div>
        <div className='mx-auto mt-8 max-w-7xl border-t border-slate-100 pt-6 text-xs text-slate-400'>
          © {new Date().getFullYear()} {appConfig.appName}. All rights reserved.
        </div>
      </footer>
    </main>
  )
}
