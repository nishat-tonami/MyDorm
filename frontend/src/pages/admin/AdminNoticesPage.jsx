import {
    Bell,
    Plus,
} from 'lucide-react'

import NoticeFormModal from '../../components/dashboard/admin/notices/NoticeFormModal.jsx'
import NoticeList from '../../components/dashboard/admin/notices/NoticeList.jsx'
import ConfirmModal from '../../components/dashboard/ConfirmModal.jsx'
import PageHeader from '../../components/dashboard/PageHeader.jsx'
import SearchInput from '../../components/dashboard/SearchInput.jsx'
import SectionBox from '../../components/dashboard/SectionBox.jsx'
import useAdminNotices from '../../hooks/useAdminNotices'

export default function AdminNoticesPage() {
    const notices = useAdminNotices()

    return (
        <div className="space-y-6">
            <PageHeader
                title="Notice Management"
                description="Announce updates and maintain important dormitory announcements."
                actions={
                    <button
                        type="button"
                        onClick={notices.openCreate}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover"
                    >
                        <Plus size={17} />
                        Create Notice
                    </button>
                }
            />

            <div className="rounded-2xl border border-[#f0eaea] bg-white p-5 shadow-sm">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#fdf0f1] text-primary">
                            <Bell size={20} />
                        </div>

                        <div>
                            <p className="text-sm font-semibold text-[#777]">
                                Published Notices
                            </p>

                            <p className="mt-1 font-heading text-2xl font-black text-[#1a1a1a]">
                                {notices.notices.length}
                            </p>
                        </div>
                    </div>

                    <SearchInput
                        value={notices.search}
                        onChange={notices.setSearch}
                        placeholder="Search notice title, content, or administrator..."
                    />
                </div>
            </div>

            <SectionBox
                title="All Notices"
                subtitle={`Showing ${notices.filteredNotices.length} of ${notices.notices.length} notices.`}
            >
                {notices.loading ? (
                    <div className="py-16 text-center text-sm text-[#777]">
                        Loading notices...
                    </div>
                ) : (
                    <NoticeList
                        notices={
                            notices.filteredNotices
                        }
                        onEdit={notices.openEdit}
                        onDelete={
                            notices.requestDelete
                        }
                    />
                )}
            </SectionBox>

            <NoticeFormModal
                open={notices.formOpen}
                onClose={notices.closeForm}
                notice={notices.editingNotice}
                onSubmit={notices.saveNotice}
                saving={notices.saving}
            />

            <ConfirmModal
                open={Boolean(
                    notices.noticeToDelete
                )}
                onClose={notices.cancelDelete}
                onConfirm={notices.confirmDelete}
                loading={notices.deleting}
                danger
                title="Delete Notice"
                confirmText="Delete Notice"
                message={
                    notices.noticeToDelete
                        ? `Are you sure you want to delete "${notices.noticeToDelete.title}"? This action cannot be undone.`
                        : ''
                }
            />
        </div>
    )
}
