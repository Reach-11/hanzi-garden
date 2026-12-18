'use client'
import type { ReactNode, ButtonHTMLAttributes } from 'react'
import { Icon } from './icons'
import { useGarden } from './garden'
export { Icon }
export function Button({
  icon,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { icon?: string }) {
  return (
    <button type="button" {...props}>
      {icon && <Icon name={icon} size={18} />}
      {children}
    </button>
  )
}
export function Action({
  icon,
  label,
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { icon: string; label: string }) {
  const { t } = useGarden()
  return (
    <Button
      icon={icon}
      title={t(label)}
      aria-label={t(label)}
      className={'icon ' + className}
      {...props}
    />
  )
}
export function AudioButton({
  id,
  label = 'Play pronunciation',
  slow,
  className,
  children,
}: {
  id: number | string
  label?: string
  slow?: boolean
  className?: string
  children?: ReactNode
}) {
  const { play, t, playing } = useGarden()
  const text = t(slow ? 'Play slowly' : label)
  return (
    <button
      type="button"
      className={
        (className ?? (slow ? 'icon slowCard' : 'icon audio')) +
        (playing === String(id) ? ' sounding' : '')
      }
      title={text}
      aria-label={children ? undefined : text}
      onClick={(e) => {
        e.stopPropagation()
        play(id, slow)
      }}
    >
      <Icon name={slow ? 'Turtle' : 'Volume2'} size={children || slow ? 18 : 23} />
      {children}
    </button>
  )
}
export function Bar({ value, label = 'Lesson progress' }: { value: number; label?: string }) {
  const { t } = useGarden()
  return (
    <div
      className="bar"
      role="progressbar"
      aria-label={t(label)}
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <span style={{ width: value + '%' }} />
    </div>
  )
}
export function Sync() {
  const { status, sync, t } = useGarden()
  return (
    <Button
      onClick={sync}
      className="link syncbutton"
      icon="RefreshCcw"
      title={t('Sync now')}
      aria-label={t('Sync progress now')}
    >
      <span data-sync="">{t(status)}</span>
    </Button>
  )
}
export function Zh({ children }: { children: ReactNode }) {
  return <span lang="zh-CN">{children}</span>
}
