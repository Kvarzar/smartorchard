import { useState } from 'react'
import { OrchardProvider } from '@/store'
import { Header } from '@/components/Header'
import { PushToast } from '@/components/PushToast'
import { TabBar } from '@/components/TabBar'
import { IrrigationTab } from '@/components/IrrigationTab'
import { OrchardMapTab } from '@/components/OrchardMapTab'
import { MonitoringTab } from '@/components/MonitoringTab'
import type { TabId } from '@/types'

export default function App() {
  const [tab, setTab] = useState<TabId>('irrigation')

  return (
    <OrchardProvider>
      <div className="desktop-backdrop min-h-100dvh flex justify-center sm:py-6 sm:px-4">
        {/* Мобильный фрейм приложения */}
        <div className="relative w-full max-w-[430px] min-h-100dvh sm:min-h-[calc(100dvh-3rem)] sm:max-h-[900px] bg-background sm:rounded-[2rem] sm:shadow-2xl sm:shadow-foreground/20 sm:border sm:border-border overflow-hidden flex flex-col">
          <Header />
          <PushToast />

          <main className="flex-1 overflow-y-auto no-scrollbar px-4 pt-4 pb-28">
            {tab === 'irrigation' && <IrrigationTab />}
            {tab === 'map' && <OrchardMapTab />}
            {tab === 'monitoring' && <MonitoringTab onGoToMap={() => setTab('map')} />}
          </main>

          <TabBar tab={tab} onChange={setTab} />
        </div>
      </div>
    </OrchardProvider>
  )
}
