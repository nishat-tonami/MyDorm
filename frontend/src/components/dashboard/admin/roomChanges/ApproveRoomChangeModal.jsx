import {
    useEffect,
    useMemo,
    useState,
} from 'react'
import {
    BedDouble,
    Building2,
    Loader2,
} from 'lucide-react'

import { adminRoomChangeApi } from '../../../../services/adminRoomChangeApi'
import { showErrorToast } from '../../../../utils/toast'
import FilterSelect from '../../FilterSelect.jsx'
import Modal from '../../Modal.jsx'

function bedLabel(bed) {
    return `${bed.building_name} • Block ${bed.block_prefix} • Floor ${bed.floor} • Room ${bed.room_number} • Bed ${bed.bed_number}`
}

export default function ApproveRoomChangeModal({
    open,
    onClose,
    request,
    onApprove,
    submitting,
}) {
    const [beds, setBeds] = useState([])
    const [loadingBeds, setLoadingBeds] = useState(false)

    const [buildingFilter, setBuildingFilter] = useState('')
    const [blockFilter, setBlockFilter] = useState('')
    const [floorFilter, setFloorFilter] = useState('')
    const [selectedBedId, setSelectedBedId] = useState('')

    useEffect(() => {
        if (!open) return

        const loadBeds = async () => {
            try {
                setLoadingBeds(true)

                const response =
                    await adminRoomChangeApi.getAvailableBeds()

                setBeds(
                    Array.isArray(response.data)
                        ? response.data
                        : []
                )
            } catch (err) {
                showErrorToast(
                    err.response?.data?.message ||
                        'Failed to load available beds.'
                )
            } finally {
                setLoadingBeds(false)
            }
        }

        setBuildingFilter('')
        setBlockFilter('')
        setFloorFilter('')
        setSelectedBedId('')
        setBeds([])

        loadBeds()
    }, [open])

    const buildings = useMemo(() => {
        const map = new Map()

        beds.forEach((bed) => {
            if (!map.has(bed.building_id)) {
                map.set(bed.building_id, {
                    value: String(bed.building_id),
                    label: bed.building_name,
                })
            }
        })

        return [...map.values()]
    }, [beds])

    const blocks = useMemo(() => {
        const map = new Map()

        beds
            .filter(
                (bed) =>
                    !buildingFilter ||
                    String(bed.building_id) ===
                        buildingFilter
            )
            .forEach((bed) => {
                if (!map.has(bed.block_id)) {
                    map.set(bed.block_id, {
                        value: String(bed.block_id),
                        label: `Block ${bed.block_prefix}`,
                    })
                }
            })

        return [...map.values()]
    }, [beds, buildingFilter])

    const floors = useMemo(() => {
        return [
            ...new Set(
                beds
                    .filter(
                        (bed) =>
                            (!buildingFilter ||
                                String(bed.building_id) ===
                                    buildingFilter) &&
                            (!blockFilter ||
                                String(bed.block_id) ===
                                    blockFilter)
                    )
                    .map((bed) => bed.floor)
            ),
        ]
            .sort((a, b) => a - b)
            .map((floor) => ({
                value: String(floor),
                label: `Floor ${floor}`,
            }))
    }, [beds, buildingFilter, blockFilter])

    const filteredBeds = useMemo(
        () =>
            beds.filter(
                (bed) =>
                    (!buildingFilter ||
                        String(bed.building_id) ===
                            buildingFilter) &&
                    (!blockFilter ||
                        String(bed.block_id) ===
                            blockFilter) &&
                    (!floorFilter ||
                        String(bed.floor) === floorFilter)
            ),
        [
            beds,
            buildingFilter,
            blockFilter,
            floorFilter,
        ]
    )

    const selectedBed = beds.find(
        (bed) => String(bed.bed_id) === selectedBedId
    )

    const handleSubmit = (e) => {
        e.preventDefault()

        if (!selectedBedId) return

        onApprove(Number(selectedBedId))
    }

    return (
        <Modal
            open={open}
            onClose={onClose}
            title="Approve Room Change"
            maxWidth="max-w-4xl"
        >
            {request && (
                <form
                    onSubmit={handleSubmit}
                    className="space-y-6"
                >
                    <div className="rounded-2xl border border-[#f0eaea] bg-[#fdfafa] p-5">
                        <p className="text-xs font-bold uppercase tracking-wide text-[#999]">
                            Student
                        </p>

                        <h3 className="mt-1 text-lg font-black text-[#1a1a1a]">
                            {request.student_name}
                        </h3>

                        <p className="mt-1 text-sm text-[#666]">
                            {request.reg_number}
                        </p>

                        <p className="mt-3 text-sm text-[#555]">
                            Current allocation:{' '}
                            <span className="font-bold">
                                {request.building_name},
                                Block {request.block_prefix},
                                Room {request.room_number},
                                Bed {request.bed_number}
                            </span>
                        </p>
                    </div>

                    <section>
                        <div className="mb-4 flex items-center gap-2">
                            <Building2
                                size={18}
                                className="text-primary"
                            />

                            <h4 className="font-black text-[#1a1a1a]">
                                Filter Available Beds
                            </h4>
                        </div>

                        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                            <FilterSelect
                                value={buildingFilter}
                                onChange={(value) => {
                                    setBuildingFilter(value)
                                    setBlockFilter('')
                                    setFloorFilter('')
                                    setSelectedBedId('')
                                }}
                                placeholder="All Buildings"
                                options={[
                                    {
                                        value: '',
                                        label: 'All Buildings',
                                    },
                                    ...buildings,
                                ]}
                            />

                            <FilterSelect
                                value={blockFilter}
                                onChange={(value) => {
                                    setBlockFilter(value)
                                    setFloorFilter('')
                                    setSelectedBedId('')
                                }}
                                disabled={!buildingFilter}
                                placeholder="All Blocks"
                                options={[
                                    {
                                        value: '',
                                        label: 'All Blocks',
                                    },
                                    ...blocks,
                                ]}
                            />

                            <FilterSelect
                                value={floorFilter}
                                onChange={(value) => {
                                    setFloorFilter(value)
                                    setSelectedBedId('')
                                }}
                                disabled={!blockFilter}
                                placeholder="All Floors"
                                options={[
                                    {
                                        value: '',
                                        label: 'All Floors',
                                    },
                                    ...floors,
                                ]}
                            />
                        </div>
                    </section>

                    <section>
                        <div className="mb-4 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                                <BedDouble
                                    size={18}
                                    className="text-primary"
                                />

                                <h4 className="font-black text-[#1a1a1a]">
                                    Select New Bed
                                </h4>
                            </div>

                            <p className="text-sm text-[#888]">
                                {filteredBeds.length} available
                            </p>
                        </div>

                        {loadingBeds ? (
                            <div className="flex min-h-[220px] items-center justify-center rounded-2xl border border-[#f0eaea]">
                                <Loader2
                                    size={28}
                                    className="animate-spin text-primary"
                                />
                            </div>
                        ) : filteredBeds.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-[#eadada] bg-[#fdfafa] p-8 text-center text-sm text-[#777]">
                                No available beds match the selected filters.
                            </div>
                        ) : (
                            <div className="grid max-h-[340px] grid-cols-1 gap-3 overflow-y-auto pr-1 md:grid-cols-2">
                                {filteredBeds.map((bed) => {
                                    const selected =
                                        selectedBedId ===
                                        String(bed.bed_id)

                                    return (
                                        <button
                                            key={bed.bed_id}
                                            type="button"
                                            onClick={() =>
                                                setSelectedBedId(
                                                    String(bed.bed_id)
                                                )
                                            }
                                            className={`rounded-xl border p-4 text-left transition ${
                                                selected
                                                    ? 'border-primary bg-[#fdf0f1] shadow-sm'
                                                    : 'border-[#f0eaea] bg-white hover:border-primary/40'
                                            }`}
                                        >
                                            <p className="font-black text-[#1a1a1a]">
                                                Room {bed.room_number}
                                                {' • '}
                                                Bed {bed.bed_number}
                                            </p>

                                            <p className="mt-1 text-xs leading-5 text-[#777]">
                                                {bed.building_name}
                                                {' • '}
                                                Block {bed.block_prefix}
                                                {' • '}
                                                Floor {bed.floor}
                                            </p>
                                        </button>
                                    )
                                })}
                            </div>
                        )}
                    </section>

                    {selectedBed && (
                        <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
                            <p className="text-xs font-bold uppercase tracking-wide text-primary">
                                Selected new allocation
                            </p>

                            <p className="mt-2 text-sm font-bold text-[#222]">
                                {bedLabel(selectedBed)}
                            </p>
                        </div>
                    )}

                    <div className="flex flex-col-reverse gap-3 border-t border-[#f0eaea] pt-5 sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={submitting}
                            className="rounded-xl border border-[#eadada] px-5 py-2.5 text-sm font-semibold text-[#555] transition hover:border-primary hover:text-primary disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={submitting || !selectedBedId}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {submitting && (
                                <Loader2
                                    size={16}
                                    className="animate-spin"
                                />
                            )}

                            Approve and Move Student
                        </button>
                    </div>
                </form>
            )}
        </Modal>
    )
}
