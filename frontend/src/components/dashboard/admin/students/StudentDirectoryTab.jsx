import {
    Eye,
    RefreshCcw,
    Trash2,
    UserCheck,
    Users,
    UserX,
} from 'lucide-react'

import EmptyState from '../../EmptyState.jsx'
import FilterSelect from '../../FilterSelect.jsx'
import LoadingState from '../../LoadingState.jsx'
import SearchInput from '../../SearchInput.jsx'
import SectionBox from '../../SectionBox.jsx'
import StatusBadge from '../../StatusBadge.jsx'
import StatusTabs from '../../StatusTabs.jsx'
import { studentAccountTabs } from '../../../../constants/adminStudents.js'
import StudentStatCard from './StudentStatCard.jsx'

export default function StudentDirectoryTab({
    students,
    filteredStudents,
    loading,
    stats,

    search,
    onSearchChange,
    departmentFilter,
    onDepartmentChange,
    sessionFilter,
    onSessionChange,
    accountFilter,
    onAccountChange,
    departments,
    sessions,

    onRefresh,
    onResetFilters,
    onViewStudent,
    onDeactivateStudent,
}) {
    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <StudentStatCard
                    label="Total Students"
                    value={stats.total}
                    icon={Users}
                />

                <StudentStatCard
                    label="Active Accounts"
                    value={stats.active}
                    icon={UserCheck}
                />

                <StudentStatCard
                    label="Inactive Accounts"
                    value={stats.inactive}
                    icon={UserX}
                />
            </div>

            <SectionBox
                title="Student Directory"
                subtitle="Search, filter, view, and manage all enrolled student accounts."
            >
                <div className="mb-5 space-y-4">
                    <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                        <SearchInput
                            value={search}
                            onChange={onSearchChange}
                            placeholder="Search name, registration, email, or phone..."
                        />

                        <button
                            type="button"
                            onClick={onRefresh}
                            disabled={loading}
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#eadada] bg-white px-4 py-2.5 text-sm font-semibold text-[#444] transition hover:border-primary hover:text-primary disabled:opacity-60"
                        >
                            <RefreshCcw
                                size={16}
                                className={
                                    loading ? 'animate-spin' : ''
                                }
                            />
                            Refresh
                        </button>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-[1fr_1fr_auto] xl:items-start">
                        <FilterSelect
                            value={departmentFilter}
                            onChange={onDepartmentChange}
                            placeholder="All Departments"
                            options={[
                                {
                                    value: '',
                                    label: 'All Departments',
                                },
                                ...departments.map((department) => ({
                                    value: department,
                                    label: department,
                                })),
                            ]}
                        />

                        <FilterSelect
                            value={sessionFilter}
                            onChange={onSessionChange}
                            placeholder="All Sessions"
                            options={[
                                {
                                    value: '',
                                    label: 'All Sessions',
                                },
                                ...sessions.map((session) => ({
                                    value: session,
                                    label: session,
                                })),
                            ]}
                        />

                        <button
                            type="button"
                            onClick={onResetFilters}
                            className="h-12 rounded-xl border border-[#eadada] px-4 text-sm font-semibold text-[#555] transition hover:border-primary hover:text-primary"
                        >
                            Clear Filters
                        </button>
                    </div>

                    <StatusTabs
                        tabs={studentAccountTabs}
                        value={accountFilter}
                        onChange={onAccountChange}
                    />

                    <p className="text-sm text-[#888]">
                        Showing {filteredStudents.length} of{' '}
                        {students.length} students
                    </p>
                </div>

                {loading ? (
                    <LoadingState />
                ) : filteredStudents.length === 0 ? (
                    <EmptyState text="No students match the selected filters." />
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-[900px] w-full text-sm">
                            <thead>
                                <tr className="border-b border-[#f0eaea] text-left text-[#777]">
                                    <th className="px-4 py-3 font-semibold">
                                        Student
                                    </th>
                                    <th className="px-4 py-3 font-semibold">
                                        Registration
                                    </th>
                                    <th className="px-4 py-3 font-semibold">
                                        Department
                                    </th>
                                    <th className="px-4 py-3 font-semibold">
                                        Session
                                    </th>
                                    <th className="px-4 py-3 font-semibold">
                                        Phone
                                    </th>
                                    <th className="px-4 py-3 text-center font-semibold">
                                        Account
                                    </th>
                                    <th className="px-4 py-3 text-right font-semibold">
                                        Actions
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-[#f5eeee]">
                                {filteredStudents.map((student) => (
                                    <tr
                                        key={student.student_id}
                                        className="transition hover:bg-[#fdfafa]"
                                    >
                                        <td className="px-4 py-4">
                                            <p className="font-bold text-[#1a1a1a]">
                                                {student.name}
                                            </p>

                                            <p className="mt-1 text-xs text-[#888]">
                                                {student.email}
                                            </p>
                                        </td>

                                        <td className="px-4 py-4 font-medium text-[#444]">
                                            {student.reg_number}
                                        </td>

                                        <td className="px-4 py-4 text-[#555]">
                                            {student.department}
                                        </td>

                                        <td className="px-4 py-4 text-[#555]">
                                            {student.session}
                                        </td>

                                        <td className="px-4 py-4 text-[#555]">
                                            {student.phone}
                                        </td>

                                        <td className="px-4 py-4 text-center">
                                            <StatusBadge
                                                status={
                                                    student.is_active
                                                        ? 'active'
                                                        : 'inactive'
                                                }
                                            />
                                        </td>

                                        <td className="px-4 py-4">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        onViewStudent(student)
                                                    }
                                                    className="inline-flex items-center gap-1.5 rounded-lg border border-primary/20 px-3 py-2 text-xs font-bold text-primary transition hover:bg-[#fdf0f1]"
                                                >
                                                    <Eye size={15} />
                                                    View
                                                </button>

                                                {Boolean(
                                                    student.is_active
                                                ) && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            onDeactivateStudent(
                                                                student
                                                            )
                                                        }
                                                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-50"
                                                    >
                                                        <Trash2 size={15} />
                                                        Deactivate
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </SectionBox>
        </div>
    )
}
