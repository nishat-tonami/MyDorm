import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import {
    showSuccessToast,
    showErrorToast
} from "../../utils/toast";
import { adminApi } from "../../services/adminApi";

import LoadingState from "../../components/dashboard/LoadingState";
import SectionBox from "../../components/dashboard/SectionBox";
import BuildingSection from "../../components/dashboard/admin/allocations/BuildingSection";
import ConfirmAllocationModal from "../../components/dashboard/admin/allocations/ConfirmAllocationModal";
import FilterSelect from "../../components/dashboard/FilterSelect";

const AdminAllocateBedPage = () => {
    const navigate = useNavigate();
    const { id } = useParams();

    const [application, setApplication] = useState(null);
    const [beds, setBeds] = useState([]);
    const [selectedBed, setSelectedBed] = useState(null);
    const [selectedBuilding, setSelectedBuilding] = useState("");
    const [selectedBlock, setSelectedBlock] = useState("");
    const [selectedFloor, setSelectedFloor] = useState("");
    const [bedFilter, setBedFilter] = useState("");
    const [allocating, setAllocating] = useState(false);
    const [confirmOpen, setConfirmOpen] =
        useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchBeds();
        fetchApplication();
    }, []);

    const fetchApplication = async () => {
        try {
            const res = await adminApi.getApplicationDetails(id);
            setApplication(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchBeds = async () => {
        try {
            const res = await adminApi.getBeds();
            setBeds(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };
    const handleAllocate = async () => {

        setConfirmOpen(false);
        if (!selectedBed) return;

        try {
            setAllocating(true);

            const res = await adminApi.allocateBed(id, {
                bed_id: selectedBed.id
            });

            // update status immediately
            setApplication(prev => ({
                ...prev,
                status: "allocated"
            }));

            // refresh bed layout so allocated bed becomes occupied
            await fetchBeds();

            showSuccessToast(res.data.message);

            navigate("/admin/applications");
        } catch (err) {
            showErrorToast(
                err.response?.data?.message ||
                "Failed to allocate bed"
            );
        } finally {
            setAllocating(false);
        }
    };

    if (loading) return <LoadingState />;

    const buildings = beds;

    const blocks = selectedBuilding
        ? beds.find(
            (building) => building.id === Number(selectedBuilding)
        )?.blocks || []
        : [];

    const floors = selectedBlock
        ? [
            ...new Set(
                blocks
                    .find(
                        (block) => block.id === Number(selectedBlock)
                    )
                    ?.rooms.map((room) => room.floor) || []
            ),
        ].sort((a, b) => a - b)
        : [];

    const filteredBuildings = beds
        .filter(
            (building) =>
                !selectedBuilding ||
                building.id === Number(selectedBuilding)
        )
        .map((building) => ({
            ...building,
            blocks: building.blocks
                .filter(
                    (block) =>
                        !selectedBlock ||
                        block.id === Number(selectedBlock)
                )
                .map((block) => ({
                    ...block,
                    rooms: block.rooms
                        .map((room) => ({
                            ...room,
                            beds:
                                bedFilter === "available"
                                    ? room.beds.filter(
                                        (bed) =>
                                            bed.status ===
                                            "available"
                                    )
                                    : room.beds,
                        }))
                        .filter(
                            (room) =>
                                (!selectedFloor ||
                                    room.floor === Number(selectedFloor)) &&
                                room.beds.length > 0
                        ),
                }))
                .filter((block) => block.rooms.length > 0),
        }))
        .filter((building) => building.blocks.length > 0);

    return (
        <div className="space-y-6">
            <button
                onClick={() => navigate(-1)}
                className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-primary"
            >
                <ArrowLeft size={18} />
                Go Back
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8">
                    <SectionBox>
                        <div className="space-y-8">

                            {/* Filters + Legend */}
                            <div className="flex flex-col gap-5 border-b border-[#f0eaea] pb-5">

                                <div className="flex flex-wrap justify-left gap-3">
                                    <div className="w-52">
                                        <FilterSelect
                                            value={selectedBuilding}
                                            onChange={(value) => {
                                                setSelectedBuilding(value);
                                                setSelectedBlock("");
                                                setSelectedFloor("");
                                            }}
                                            placeholder="All Building"
                                            options={[
                                                {
                                                    value: "",
                                                    label: "All Buildings",
                                                },
                                                ...buildings.map((building) => ({
                                                    value: String(building.id),
                                                    label: building.name,
                                                })),
                                            ]}
                                        />
                                    </div>

                                    <div className="w-34">
                                        <FilterSelect
                                            value={selectedBlock}
                                            onChange={(value) => {
                                                setSelectedBlock(value);
                                                setSelectedFloor("");
                                            }}
                                            disabled={!selectedBuilding}
                                            placeholder="All Blocks"
                                            options={[
                                                {
                                                    value: "",
                                                    label: "All Blocks",
                                                },
                                                ...blocks.map((block) => ({
                                                    value: String(block.id),
                                                    label: block.name,
                                                })),
                                            ]}
                                        />
                                    </div>

                                    <div className="w-34">
                                        <FilterSelect
                                            value={selectedFloor}
                                            onChange={setSelectedFloor}
                                            disabled={!selectedBlock}
                                            placeholder="All Floors"
                                            options={[
                                                {
                                                    value: "",
                                                    label: "All Floors",
                                                },
                                                ...floors.map((floor) => ({
                                                    value: String(floor),
                                                    label: `Floor ${floor}`,
                                                })),
                                            ]}
                                        />
                                    </div>
                                    <div className="w-38">
                                        <FilterSelect
                                            value={bedFilter}
                                            onChange={setBedFilter}
                                            placeholder="All Beds"
                                            options={[
                                                {
                                                    label: "All Beds",
                                                    value: "all",
                                                },
                                                {
                                                    label: "Available Beds",
                                                    value: "available",
                                                },
                                            ]}
                                        />
                                    </div>
                                </div>

                                <div className="flex flex-wrap gap-6 text-sm">

                                    <div className="flex items-center gap-2">
                                        <div className="h-4 w-4 rounded border border-green-500 bg-green-50"></div>
                                        <span>Available</span>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <div className="h-4 w-4 rounded border border-red-500 bg-red-50"></div>
                                        <span>Occupied</span>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <div className="h-4 w-4 rounded bg-primary"></div>
                                        <span>Selected</span>
                                    </div>

                                </div>
                            </div>

                            {/* Buildings */}
                            {filteredBuildings.length > 0 ? (
                                filteredBuildings.map((building) => (
                                    <BuildingSection
                                        key={building.id}
                                        building={building}
                                        selectedBed={selectedBed}
                                        application={application}
                                        onSelectBed={setSelectedBed}
                                    />
                                ))
                            ) : (
                                <div className="rounded-xl border border-dashed border-gray-300 py-16 text-center text-gray-500">
                                    {bedFilter === "available"
                                        ? "No available beds found for the selected filters."
                                        : "No rooms found for the selected filters."}
                                </div>
                            )}

                        </div>
                    </SectionBox>
                </div>

                <div className="lg:col-span-4">
                    <SectionBox title="Student Information">
                        {application && (
                            <div className="space-y-4">

                                <div>
                                    <p className="text-xs uppercase text-gray-500">
                                        Student
                                    </p>
                                    <p className="font-medium">
                                        {application.student.name}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs uppercase text-gray-500">
                                        Registration
                                    </p>
                                    <p>{application.student.reg_number}</p>
                                </div>

                                <div>
                                    <p className="text-xs uppercase text-gray-500">
                                        Department
                                    </p>
                                    <p>{application.student.department}</p>
                                </div>

                                <div>
                                    <p className="text-xs uppercase text-gray-500">
                                        Session
                                    </p>
                                    <p>{application.student.session}</p>
                                </div>

                                <div>
                                    <p className="text-xs uppercase text-gray-500">
                                        Status
                                    </p>
                                    <p className="capitalize">
                                        {application.status}
                                    </p>
                                </div>
                                {selectedBed && (
                                    <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 space-y-2">

                                        <p className="text-sm font-semibold text-primary">
                                            Selected Bed
                                        </p>

                                        <div className="text-sm space-y-1">
                                            <p>
                                                Building: {selectedBed.building_name}
                                            </p>

                                            <p>
                                                Block: {selectedBed.block_name}
                                            </p>

                                            <p>
                                                Room: {selectedBed.room_number}
                                            </p>

                                            <p>
                                                Bed: {selectedBed.bed_number}
                                            </p>
                                        </div>

                                    </div>
                                )}

                            </div>
                        )}
                    </SectionBox>
                    <div className="pt-6">
                        <button
                            disabled={!selectedBed || allocating}
                            onClick={() => setConfirmOpen(true)}
                            className="w-full rounded-xl bg-primary px-4 py-3 font-semibold text-white disabled:opacity-50"
                        >
                            {allocating ? "Allocating..." : "Allocate Bed"}
                        </button>
                    </div>
                </div>

            </div>
            <ConfirmAllocationModal
                open={confirmOpen}
                application={application}
                bed={selectedBed}
                onCancel={() => setConfirmOpen(false)}
                onConfirm={handleAllocate}
            />
        </div>
    );
};

export default AdminAllocateBedPage;