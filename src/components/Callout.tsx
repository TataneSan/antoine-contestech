export function Callout({ type = 'info', title, children }:{ type?: 'info'|'success'|'warning'|'danger', title?: string, children?: any }) {
  const colors: Record<string,string> = {
    info: 'border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-200',
    success: 'border-green-200 bg-green-50 text-green-800 dark:border-green-900 dark:bg-green-950/40 dark:text-green-200',
    warning: 'border-yellow-200 bg-yellow-50 text-yellow-900 dark:border-yellow-900 dark:bg-yellow-950/40 dark:text-yellow-200',
    danger: 'border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200',
  }
  return (
    <div className={`border rounded-md p-3 text-sm ${colors[type] || colors.info}`}>
      {title && <div className="font-medium mb-1">{title}</div>}
      <div className="space-y-1">{children}</div>
    </div>
  )
}
