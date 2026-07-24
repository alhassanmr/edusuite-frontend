import Sidebar from './Sidebar'

export default function MainLayout({ children, title, subtitle, actions }) {
  return (
    <div className="flex min-h-screen bg-surface">
      <Sidebar />
      <main className="flex-1 flex flex-col md:ml-0">
        {/* Header */}
        {title && (
          <div className="bg-panel border-b border-black/10 sticky top-0 z-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex justify-between items-start">
              <div>
                <h1 className="text-2xl font-display font-bold text-ink">{title}</h1>
                {subtitle && <p className="text-sm text-ink/60 mt-1">{subtitle}</p>}
              </div>
              {actions && <div className="flex gap-3">{actions}</div>}
            </div>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          {children}
        </div>
      </main>
    </div>
  )
}
