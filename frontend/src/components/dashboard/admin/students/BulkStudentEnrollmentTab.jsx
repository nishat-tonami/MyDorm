import {
    Download,
    Loader2,
    Upload,
} from 'lucide-react'

import SectionBox from '../../SectionBox.jsx'
import StudentInfoItem from './StudentInfoItem.jsx'

function UploadSummary({ result }) {
    if (!result) return null

    return (
        <SectionBox
            title="Upload Result"
            subtitle="Summary returned after processing the spreadsheet."
        >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <StudentInfoItem
                    label="Total Rows"
                    value={String(result.total ?? 0)}
                />

                <StudentInfoItem
                    label="Created Students"
                    value={String(result.created ?? 0)}
                />

                <StudentInfoItem
                    label="Skipped Students"
                    value={String(result.skipped ?? 0)}
                />
            </div>

            {Array.isArray(result.errors) &&
                result.errors.length > 0 && (
                    <div className="mt-6 space-y-3">
                        <h3 className="text-sm font-black text-[#1a1a1a]">
                            Row-level errors
                        </h3>

                        {result.errors.map((error, index) => (
                            <div
                                key={`${error.row}-${error.reg_number}-${index}`}
                                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                            >
                                <p className="font-bold">
                                    Row {error.row}
                                </p>

                                <p className="mt-1">
                                    Registration:{' '}
                                    {error.reg_number}
                                </p>

                                <p className="mt-1">
                                    {error.reason}
                                </p>
                            </div>
                        ))}
                    </div>
                )}
        </SectionBox>
    )
}

export default function BulkStudentEnrollmentTab({
    selectedFile,
    error,
    uploading,
    result,
    fileInputKey,
    downloadingTemplate,
    onDownloadTemplate,
    onFileChange,
    onClearFile,
    onUpload,
}) {
    return (
        <div className="space-y-6">
            <SectionBox
                title="Bulk Enrollment"
                subtitle="Download the official template, complete it, and upload one .xlsx file containing up to 500 students."
            >
                <div className="space-y-6">
                    <div className="rounded-2xl border border-[#f0eaea] bg-[#fdfafa] p-5">
                        <h3 className="font-black text-[#1a1a1a]">
                            Step 1: Download the template
                        </h3>

                        <p className="mt-2 text-sm leading-6 text-[#666]">
                            Keep the existing column names unchanged:
                            login_id, name, reg_number, email,
                            department, session, and phone.
                        </p>

                        <button
                            type="button"
                            onClick={onDownloadTemplate}
                            disabled={downloadingTemplate}
                            className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl border border-primary/25 bg-white px-5 py-3 text-sm font-semibold text-primary transition hover:bg-[#fdf0f1] disabled:opacity-60"
                        >
                            {downloadingTemplate ? (
                                <Loader2
                                    size={16}
                                    className="animate-spin"
                                />
                            ) : (
                                <Download size={16} />
                            )}

                            Download Excel Template
                        </button>
                    </div>

                    <div className="rounded-2xl border border-dashed border-[#e6d7d8] bg-white p-5">
                        <h3 className="font-black text-[#1a1a1a]">
                            Step 2: Upload the completed file
                        </h3>

                        <input
                            key={fileInputKey}
                            type="file"
                            accept=".xlsx"
                            onChange={onFileChange}
                            className="mt-4 block w-full text-sm text-[#555] file:mr-4 file:rounded-xl file:border-0 file:bg-primary file:px-4 file:py-2.5 file:text-sm file:font-semibold file:text-white hover:file:bg-primary-hover"
                        />

                        {selectedFile && (
                            <div className="mt-4 flex flex-col gap-3 rounded-xl border border-[#f0eaea] bg-[#fdfafa] p-4 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <p className="text-xs font-bold uppercase tracking-wide text-[#999]">
                                        Selected file
                                    </p>

                                    <p className="mt-1 text-sm font-semibold text-[#222]">
                                        {selectedFile.name}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={onClearFile}
                                    className="rounded-xl border border-[#eadada] px-4 py-2 text-sm font-semibold text-[#555] transition hover:border-primary hover:text-primary"
                                >
                                    Clear File
                                </button>
                            </div>
                        )}

                        {error && (
                            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                                {error}
                            </div>
                        )}

                        <div className="mt-5 flex justify-end">
                            <button
                                type="button"
                                onClick={onUpload}
                                disabled={
                                    uploading || !selectedFile
                                }
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {uploading ? (
                                    <Loader2
                                        size={16}
                                        className="animate-spin"
                                    />
                                ) : (
                                    <Upload size={16} />
                                )}

                                Upload Students
                            </button>
                        </div>
                    </div>
                </div>
            </SectionBox>

            <UploadSummary result={result} />
        </div>
    )
}
