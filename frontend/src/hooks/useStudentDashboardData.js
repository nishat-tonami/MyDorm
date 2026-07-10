import { useCallback, useEffect, useState } from 'react'
import { studentApi } from '../services/studentApi'
import { showErrorToast } from '../utils/toast'

export default function useStudentDashboardData() {
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState(null)

  const [application, setApplication] = useState(null)
  const [allocation, setAllocation] = useState(null)
  const [notices, setNotices] = useState([])
  const [mealPlans, setMealPlans] = useState([])
  const [complaints, setComplaints] = useState([])
  const [roomChanges, setRoomChanges] = useState([])

  const refresh = useCallback(async () => {
    setLoading(true)

    try {
      const [
        applicationRes,
        allocationRes,
        noticesRes,
        mealPlansRes,
        complaintsRes,
        roomChangesRes,
      ] = await Promise.allSettled([
        studentApi.getApplicationStatus(),
        studentApi.getMyAllocation(),
        studentApi.getNotices(),
        studentApi.getMealPlans(),
        studentApi.getMyComplaints(),
        studentApi.getMyRoomChanges(),
      ])

      setApplication(
        applicationRes.status === 'fulfilled'
          ? applicationRes.value.data
          : null
      )

      setAllocation(
        allocationRes.status === 'fulfilled'
          ? allocationRes.value.data
          : null
      )

      setNotices(
        noticesRes.status === 'fulfilled'
          ? noticesRes.value.data || []
          : []
      )

      setMealPlans(
        mealPlansRes.status === 'fulfilled'
          ? mealPlansRes.value.data || []
          : []
      )

      setComplaints(
        complaintsRes.status === 'fulfilled'
          ? complaintsRes.value.data || []
          : []
      )

      setRoomChanges(
        roomChangesRes.status === 'fulfilled'
          ? roomChangesRes.value.data || []
          : []
      )

      setLastUpdated(new Date())
    } catch (err) {
      showErrorToast('Failed to load dashboard data.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  useEffect(() => {
    const handleRefresh = () => {
      refresh()
    }

    window.addEventListener('student-dashboard-refresh', handleRefresh)

    return () => {
      window.removeEventListener('student-dashboard-refresh', handleRefresh)
    }
  }, [refresh])

  return {
    loading,
    lastUpdated,
    application,
    allocation,
    notices,
    mealPlans,
    complaints,
    roomChanges,
    refresh,
  }
}