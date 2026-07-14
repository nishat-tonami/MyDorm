const BuildingForm = ({
    form,
    errors,
    onChange,
    mode = "create",
}) => {
    return (
        <div className="space-y-5">
            <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                    Building Name <span className="text-red-500">*</span>
                </label>

                <input
                    name="name"
                    value={form.name}
                    onChange={onChange}
                    className="w-full rounded-xl border border-gray-300 px-4 py-2.5 outline-none transition focus:border-primary"
                />

                {errors.name && (
                    <p className="mt-1 text-sm text-red-600">
                        {errors.name}
                    </p>
                )}
            </div>

            <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                    Description
                </label>

                <textarea
                    rows={3}
                    name="description"
                    value={form.description}
                    onChange={onChange}
                    className="w-full rounded-xl border border-gray-300 px-4 py-2.5 outline-none transition focus:border-primary"
                />
            </div>

            {mode === "create" && (
                <div className="grid gap-5 md:grid-cols-3">
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Floors <span className="text-red-500">*</span>
                        </label>

                        <input
                            type="number"
                            min="1"
                            name="num_floors"
                            value={form.num_floors}
                            onChange={onChange}
                            className="w-full rounded-xl border border-gray-300 px-4 py-2.5 outline-none transition focus:border-primary"
                        />

                        {errors.num_floors && (
                            <p className="mt-1 text-sm text-red-600">
                                {errors.num_floors}
                            </p>
                        )}
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Rooms / Floor <span className="text-red-500">*</span>
                        </label>

                        <input
                            type="number"
                            min="1"
                            name="rooms_per_block_per_floor"
                            value={form.rooms_per_block_per_floor}
                            onChange={onChange}
                            className="w-full rounded-xl border border-gray-300 px-4 py-2.5 outline-none transition focus:border-primary"
                        />

                        {errors.rooms_per_block_per_floor && (
                            <p className="mt-1 text-sm text-red-600">
                                {errors.rooms_per_block_per_floor}
                            </p>
                        )}
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Beds / Room <span className="text-red-500">*</span>
                        </label>

                        <input
                            type="number"
                            min="1"
                            name="beds_per_room"
                            value={form.beds_per_room}
                            onChange={onChange}
                            className="w-full rounded-xl border border-gray-300 px-4 py-2.5 outline-none transition focus:border-primary"
                        />

                        {errors.beds_per_room && (
                            <p className="mt-1 text-sm text-red-600">
                                {errors.beds_per_room}
                            </p>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default BuildingForm;