import { useEffect, useState } from "react";

import Modal from "../../Modal";
import BuildingForm from "./BuildingForm";
import { initialBuildingForm } from "../../../../constants/initialBuildingForm";

const BuildingModal = ({
    open,
    onClose,
    onSubmit,
    loading,
    mode = "create",
    initialData = null,
}) => {

    const [form, setForm] = useState(initialBuildingForm);
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (!open) return;

        if (mode === "edit" && initialData) {
            setForm({
                ...initialBuildingForm,
                name: initialData.name,
                description: initialData.description || "",
            });
        } else {
            setForm(initialBuildingForm);
        }

        setErrors({});
    }, [open, mode, initialData]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const nextErrors = {};

        if (!form.name?.trim()) {
            nextErrors.name = "Building name is required.";
        }

        if (Number(form.num_floors) < 1) {
            nextErrors.num_floors = "Must be at least 1.";
        }

        if (Number(form.rooms_per_block_per_floor) < 1) {
            nextErrors.rooms_per_block_per_floor = "Must be at least 1.";
        }

        if (Number(form.beds_per_room) < 1) {
            nextErrors.beds_per_room = "Must be at least 1.";
        }

        if (Object.keys(nextErrors).length) {
            setErrors(nextErrors);
            return;
        }

        setErrors({});
        onSubmit(form);
    };

    const handleClose = () => {
        if (loading) return;

        setForm(initialBuildingForm);
        setErrors({});
        
        onClose();
    };

    return (
        <Modal
            open={open}
            onClose={handleClose}
            title={
                mode === "create"
                    ? "Add Building"
                    : "Edit Building"
            }
            maxWidth="max-w-3xl"
        >
            <form
                onSubmit={handleSubmit}
                className="space-y-6"
            >
                <BuildingForm
                    form={form}
                    errors={errors}
                    onChange={handleChange}
                    mode={mode}
                />

                <div className="flex justify-end gap-3 border-t border-gray-200 pt-5">
                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={loading}
                        className="rounded-xl border border-gray-300 px-5 py-2.5 font-medium transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={loading}
                        className="rounded-xl bg-primary px-5 py-2.5 font-medium text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading
                            ? mode === "create"
                                ? "Creating..."
                                : "Saving..."
                            : mode === "create"
                                ? "Create Building"
                                : "Save Changes"}
                    </button>
                </div>
            </form>
        </Modal>
    );
};

export default BuildingModal;