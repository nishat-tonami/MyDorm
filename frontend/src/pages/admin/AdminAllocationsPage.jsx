import { useEffect, useState } from 'react'

import { adminApi } from '../../services/adminApi'
import { showSuccessToast, showErrorToast } from '../../utils/toast'
import LoadingState from '../../components/dashboard/LoadingState'

import AllocationFilters from '../../components/dashboard/admin/allocations/AllocationFilters'
import AllocationTable from '../../components/dashboard/admin/allocations/AllocationTable'
import ViewAllocationModal from '../../components/dashboard/admin/allocations/ViewAllocationModal'
import VacateAllocationModal from '../../components/dashboard/admin/allocations/VacateAllocationModal'
import ReassignAllocationModal from '../../components/dashboard/admin/allocations/ReassignAllocationModal'

const AdminAllocationsPage = () => {
  const [loading, setLoading] = useState(true)
  const [allocations, setAllocations] = useState([])

  const [filters, setFilters] = useState({
    search: '',
    building: '',
    department: '',
    session: '',
    status: '',
    view: 'current',
    page: 1,
    limit: 10,
  })

  const [selectedAllocation, setSelectedAllocation] = useState(null)
  const [vacateOpen, setVacateOpen] = useState(false)
  const [vacating, setVacating] = useState(false)
  const [reassignOpen, setReassignOpen] = useState(false)
  const [reassigning, setReassigning] = useState(false)
  const [viewOpen, setViewOpen] = useState(false)
  const [viewLoading, setViewLoading] = useState(false)
  const [selectedAllocationDetails, setSelectedAllocationDetails] = useState(null)

  const refreshAllocations = async () => {
    try {
      const { data } = await adminApi.getAllocations(filters)
      setAllocations(data.allocations)
    } catch (error) {
      console.error(error)
      showErrorToast(
        error.response?.data?.error || 'Failed to load allocations.'
      )
    }
  }

  useEffect(() => {
    let cancelled = false

    adminApi
      .getAllocations(filters)
      .then(({ data }) => {
        if (!cancelled) setAllocations(data.allocations)
      })
      .catch((error) => {
        if (cancelled) return
        console.error(error)
        showErrorToast(
          error.response?.data?.error || 'Failed to load allocations.'
        )
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [filters])

  const closeVacateModal = () => {
    if (vacating) return
    setVacateOpen(false)
    setSelectedAllocation(null)
  }

  const closeReassignModal = () => {
    if (reassigning) return
    setReassignOpen(false)
    setSelectedAllocation(null)
  }

  const handleVacate = async (reason) => {
    if (!selectedAllocation) return

    try {
      setVacating(true)
      const { data } = await adminApi.vacateAllocation(
        selectedAllocation.id,
        { reason }
      )

      showSuccessToast(data.message)
      setVacateOpen(false)
      setSelectedAllocation(null)
      await refreshAllocations()
    } catch (error) {
      console.error(error)
      showErrorToast(
        error.response?.data?.error || 'Failed to vacate allocation.'
      )
    } finally {
      setVacating(false)
    }
  }

  const handleReassign = async (payload) => {
    if (!selectedAllocation) return

    try {
      setReassigning(true)
      const { data } = await adminApi.reassignAllocation(
        selectedAllocation.id,
        payload
      )

      showSuccessToast(data.message)
      setReassignOpen(false)
      setSelectedAllocation(null)
      await refreshAllocations()
    } catch (error) {
      console.error(error)
      showErrorToast(
        error.response?.data?.error || 'Failed to reassign allocation.'
      )
    } finally {
      setReassigning(false)
    }
  }

  const handleView = async (allocation) => {
    try {
      setViewOpen(true)
      setViewLoading(true)
      setSelectedAllocationDetails(null)

      const { data } = await adminApi.getAllocationDetails(allocation.id)
      setSelectedAllocationDetails(data)
    } catch (error) {
      console.error(error)
      showErrorToast(
        error.response?.data?.error || 'Failed to load allocation.'
      )
      setViewOpen(false)
    } finally {
      setViewLoading(false)
    }
  }

  const buildingOptions = [
    ...new Map(
      allocations.map((allocation) => [
        allocation.building_id,
        {
          value: String(allocation.building_id),
          label: allocation.building_name,
        },
      ])
    ).values(),
  ]

  const departmentOptions = [...new Set(allocations.map((item) => item.department))]
    .filter(Boolean)
    .map((department) => ({ value: department, label: department }))

  const sessionOptions = [...new Set(allocations.map((item) => item.session))]
    .filter(Boolean)
    .map((session) => ({ value: session, label: session }))

  if (loading) return <LoadingState />

  return (
    <div className="space-y-8">
      <AllocationFilters
        filters={filters}
        setFilters={setFilters}
        buildingOptions={buildingOptions}
        departmentOptions={departmentOptions}
        sessionOptions={sessionOptions}
      />

      <AllocationTable
        allocations={allocations}
        onView={handleView}
        onReassign={(allocation) => {
          setSelectedAllocation(allocation)
          setReassignOpen(true)
        }}
        onVacate={(allocation) => {
          setSelectedAllocation(allocation)
          setVacateOpen(true)
        }}
      />

      <ViewAllocationModal
        open={viewOpen}
        onClose={() => {
          setViewOpen(false)
          setSelectedAllocationDetails(null)
        }}
        allocation={selectedAllocationDetails}
        loading={viewLoading}
      />

      <VacateAllocationModal
        key={`vacate-${selectedAllocation?.id || 'none'}`}
        open={vacateOpen}
        onClose={closeVacateModal}
        allocation={selectedAllocation}
        onVacate={handleVacate}
        submitting={vacating}
      />

      <ReassignAllocationModal
        key={`reassign-${selectedAllocation?.id || 'none'}`}
        open={reassignOpen}
        onClose={closeReassignModal}
        allocation={selectedAllocation}
        onReassign={handleReassign}
        submitting={reassigning}
      />
    </div>
  )
}

export default AdminAllocationsPage
