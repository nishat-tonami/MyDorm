import { useEffect, useState } from "react";
import Modal from "../../Modal";
import { adminApi } from "../../../../services/adminApi";

const AllocateBedModal = ({
    open,
    onClose,
    application,
    onSubmit,
    loading,
}) => {
    const [beds, setBeds] = useState([]);
    const [selectedBed, setSelectedBed] = useState("");
    const [bedsLoading, setBedsLoading] = useState(false);

    useEffect(() => {
        if (!open) return;

        setSelectedBed("");
        fetchBeds();
    }, [open]);

    const fetchBeds = async () => {
        try {
            setBedsLoading(true);

            const res = await adminApi.getAvailableBeds();

            setBeds(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setBedsLoading(false);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!selectedBed) return;

        onSubmit({
            bed_id: Number(selectedBed),
        });
    };

    return (
        <Modal
            open={open}
            onClose={onClose}
            title="Allocate Bed"
            maxWidth="max-w-xl"
        >
            {!application ? (
                <div className="py-8 text-center text-gray-500">
                    Loading...
                </div>
            ) : (
                <form
                    onSubmit={handleSubmit}
                    className="space-y-6"
                >
                    <div>
                        <p className="text-lg font-semibold">
                            {application.name}
                        </p>

                        <p className="text-sm text-gray-500">
                            {application.reg_number}
                        </p>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            Available Beds
                        </label>

                        <select
                            value={selectedBed}
                            onChange={(e) =>
                                setSelectedBed(e.target.value)
                            }
                            disabled={bedsLoading}
                            className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:border-primary outline-none"
                        >
                            <option value="">
                                Select a bed...
                            </option>

                            {beds.map((bed) => (
                                <option
                                    key={bed.id}
                                    value={bed.id}
                                >
                                    {bed.display_name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="flex justify-end gap-3 border-t pt-5">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={
                                loading ||
                                !selectedBed
                            }
                            className="rounded-lg bg-primary px-5 py-2 text-sm font-medium text-white hover:bg-primary/90 disabled:opacity-60"
                        >
                            {loading
                                ? "Allocating..."
                                : "Allocate Bed"}
                        </button>
                    </div>
                </form>
            )}
        </Modal>
    );
};

export default AllocateBedModal;