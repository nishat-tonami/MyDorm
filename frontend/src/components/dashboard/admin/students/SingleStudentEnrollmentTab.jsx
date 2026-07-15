import { Loader2 } from 'lucide-react'

import SectionBox from '../../SectionBox.jsx'
import StudentFormInput from './StudentFormInput.jsx'

export default function SingleStudentEnrollmentTab({
    form,
    errors,
    submitting,
    onChange,
    onSubmit,
}) {
    return (
        <SectionBox
            title="Enroll One Student"
            subtitle="Create one student account manually. The registration number becomes the temporary password."
        >
            <form
                onSubmit={onSubmit}
                className="space-y-6"
            >
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <StudentFormInput
                        label="Login ID"
                        name="login_id"
                        value={form.login_id}
                        onChange={onChange}
                        error={errors.login_id}
                        placeholder="Example: 2022831001"
                    />

                    <StudentFormInput
                        label="Full Name"
                        name="name"
                        value={form.name}
                        onChange={onChange}
                        error={errors.name}
                    />

                    <StudentFormInput
                        label="Registration Number"
                        name="reg_number"
                        value={form.reg_number}
                        onChange={onChange}
                        error={errors.reg_number}
                    />

                    <StudentFormInput
                        label="Email Address"
                        name="email"
                        type="email"
                        value={form.email}
                        onChange={onChange}
                        error={errors.email}
                    />

                    <StudentFormInput
                        label="Department"
                        name="department"
                        value={form.department}
                        onChange={onChange}
                        error={errors.department}
                        placeholder="Example: CSE"
                    />

                    <StudentFormInput
                        label="Session"
                        name="session"
                        value={form.session}
                        onChange={onChange}
                        error={errors.session}
                        placeholder="Example: 2022-23"
                    />

                    <StudentFormInput
                        label="Phone"
                        name="phone"
                        value={form.phone}
                        onChange={onChange}
                        error={errors.phone}
                    />
                </div>

                {errors.form && (
                    <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {errors.form}
                    </div>
                )}

                <div className="rounded-xl border border-[#f0eaea] bg-[#fdfafa] px-4 py-3 text-sm leading-6 text-[#666]">
                    The initial password is the student&apos;s
                    registration number. The student must change it
                    after the first login.
                </div>

                <div className="flex justify-end">
                    <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {submitting && (
                            <Loader2
                                size={16}
                                className="animate-spin"
                            />
                        )}

                        Create Student
                    </button>
                </div>
            </form>
        </SectionBox>
    )
}
