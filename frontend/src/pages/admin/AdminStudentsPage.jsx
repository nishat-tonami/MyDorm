import { useState } from 'react'

import BulkStudentEnrollmentTab from '../../components/dashboard/admin/students/BulkStudentEnrollmentTab.jsx'
import SingleStudentEnrollmentTab from '../../components/dashboard/admin/students/SingleStudentEnrollmentTab.jsx'
import StudentDetailsModal from '../../components/dashboard/admin/students/StudentDetailsModal.jsx'
import StudentDirectoryTab from '../../components/dashboard/admin/students/StudentDirectoryTab.jsx'
import ConfirmModal from '../../components/dashboard/ConfirmModal.jsx'
import PageHeader from '../../components/dashboard/PageHeader.jsx'
import StatusTabs from '../../components/dashboard/StatusTabs.jsx'
import { studentManagementTabs } from '../../constants/adminStudents'
import useAdminStudents from '../../hooks/useAdminStudents'
import useBulkStudentEnrollment from '../../hooks/useBulkStudentEnrollment'
import useSingleStudentEnrollment from '../../hooks/useSingleStudentEnrollment'

export default function AdminStudentsPage() {
    const [mode, setMode] = useState('list')

    const studentDirectory = useAdminStudents()

    const singleEnrollment =
        useSingleStudentEnrollment({
            onCreated: async () => {
                await studentDirectory.fetchStudents()
                setMode('list')
            },
        })

    const bulkEnrollment =
        useBulkStudentEnrollment({
            onUploaded: studentDirectory.fetchStudents,
        })

    return (
        <div className="space-y-6">
            <PageHeader
                title="Student Management"
                description="View all student accounts, enroll one student, or import multiple students from Excel."
            />

            <StatusTabs
                tabs={studentManagementTabs}
                value={mode}
                onChange={setMode}
            />

            {mode === 'list' && (
                <StudentDirectoryTab
                    students={studentDirectory.students}
                    filteredStudents={
                        studentDirectory.filteredStudents
                    }
                    loading={studentDirectory.studentsLoading}
                    stats={studentDirectory.studentStats}
                    search={studentDirectory.search}
                    onSearchChange={studentDirectory.setSearch}
                    departmentFilter={
                        studentDirectory.departmentFilter
                    }
                    onDepartmentChange={
                        studentDirectory.setDepartmentFilter
                    }
                    sessionFilter={
                        studentDirectory.sessionFilter
                    }
                    onSessionChange={
                        studentDirectory.setSessionFilter
                    }
                    accountFilter={
                        studentDirectory.accountFilter
                    }
                    onAccountChange={
                        studentDirectory.setAccountFilter
                    }
                    departments={studentDirectory.departments}
                    sessions={studentDirectory.sessions}
                    onRefresh={studentDirectory.fetchStudents}
                    onResetFilters={
                        studentDirectory.resetFilters
                    }
                    onViewStudent={
                        studentDirectory.viewStudent
                    }
                    onDeactivateStudent={
                        studentDirectory.requestDeactivation
                    }
                />
            )}

            {mode === 'single' && (
                <SingleStudentEnrollmentTab
                    form={singleEnrollment.form}
                    errors={singleEnrollment.errors}
                    submitting={singleEnrollment.submitting}
                    onChange={singleEnrollment.handleChange}
                    onSubmit={singleEnrollment.handleSubmit}
                />
            )}

            {mode === 'bulk' && (
                <BulkStudentEnrollmentTab
                    selectedFile={
                        bulkEnrollment.selectedFile
                    }
                    error={bulkEnrollment.error}
                    uploading={bulkEnrollment.uploading}
                    result={bulkEnrollment.result}
                    fileInputKey={
                        bulkEnrollment.fileInputKey
                    }
                    downloadingTemplate={
                        bulkEnrollment.downloadingTemplate
                    }
                    onDownloadTemplate={
                        bulkEnrollment.downloadTemplate
                    }
                    onFileChange={
                        bulkEnrollment.handleFileChange
                    }
                    onClearFile={
                        bulkEnrollment.clearFile
                    }
                    onUpload={
                        bulkEnrollment.uploadStudents
                    }
                />
            )}

            <StudentDetailsModal
                open={studentDirectory.detailsOpen}
                onClose={
                    studentDirectory.closeStudentDetails
                }
                details={studentDirectory.studentDetails}
                loading={studentDirectory.detailsLoading}
            />

            <ConfirmModal
                open={Boolean(
                    studentDirectory.studentToDeactivate
                )}
                onClose={
                    studentDirectory.cancelDeactivation
                }
                onConfirm={
                    studentDirectory.confirmDeactivation
                }
                loading={studentDirectory.deactivating}
                danger
                title="Deactivate Student Account"
                confirmText="Deactivate Account"
                message={
                    studentDirectory.studentToDeactivate
                        ? `Deactivate ${studentDirectory.studentToDeactivate.name}'s account? If the student has an active allocation, the allocation will be closed and the bed will become available.`
                        : ''
                }
            />
        </div>
    )
}
