import EmptyState from '../../EmptyState.jsx'
import NoticeCard from './NoticeCard.jsx'

export default function NoticeList({
    notices,
    onEdit,
    onDelete,
}) {
    if(notices.length===0) {
        return (
            <EmptyState text="No notices found." />
        )
    }

    return (
        <div className="space-y-5">
            {notices.map((notice) => (
                <NoticeCard
                    key={notice.id}
                    notice={notice}
                    onEdit={onEdit}
                    onDelete={onDelete}
                />
            ))}
        </div>
    )
}
