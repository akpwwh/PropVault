import { useData } from '../../context/DataContext'
import PageHeader from '../../components/common/PageHeader'
import LogTable from '../../components/common/LogTable'

export default function ActivityPage() {
  const { activity, loading } = useData()
  if (loading) return null
  return <div className="mx-auto max-w-6xl"><PageHeader title="Activity History" subtitle="A record of what has been done with your properties and documents." /><LogTable rows={activity} /></div>
}
