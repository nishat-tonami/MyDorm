import { useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'

import useStudentDashboardData from '../../hooks/useStudentDashboardData'
import { studentApi } from '../../services/studentApi'
import { showSuccessToast, showErrorToast } from '../../utils/toast'

import LoadingState from '../../components/dashboard/LoadingState.jsx'
import SectionBox from '../../components/dashboard/SectionBox.jsx'
import StatusBadge from '../../components/dashboard/StatusBadge.jsx'

function formatDate(value) {
  if (!value) return 'N/A'
  return new Date(value).toLocaleString()
}

function ReadOnlyInfo({ label, value }) {
  return (
    <div className="bg-[#fdfafa] border border-[#f0eaea] rounded-xl p-4">
      <p className="text-sm text-[#888] mb-1">{label}</p>
      <p className="text-sm font-bold text-[#1a1a1a] break-words">
        {value || 'N/A'}
      </p>
    </div>
  )
}

function InputField({
  label,
  name,
  value,
  onChange,
  required = true,
  placeholder,
}) {
  return (
    <div>
      <label className="text-sm font-semibold text-[#333] mb-1.5 block">
        {label}
      </label>

      <input
        type="text"
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        placeholder={placeholder}
        className="w-full border border-primary/30 rounded-xl px-4 py-3 text-sm outline-none focus:border-primary transition-colors"
      />
    </div>
  )
}

function TextAreaField({
  label,
  name,
  value,
  onChange,
  required = true,
  placeholder,
}) {
  return (
    <div>
      <label className="text-sm font-semibold text-[#333] mb-1.5 block">
        {label}
      </label>

      <textarea
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        placeholder={placeholder}
        rows={3}
        className="w-full border border-primary/30 rounded-xl px-4 py-3 text-sm outline-none focus:border-primary transition-colors resize-none"
      />
    </div>
  )
}

export default function StudentApplicationPage() {
  const { loading, application, refresh } = useStudentDashboardData()

  const [profile, setProfile] = useState(null)
  const [profileLoading, setProfileLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [showApplicationForm, setShowApplicationForm] = useState(false)

  const [form, setForm] = useState({
    father_name: '',
    father_phone: '',
    mother_name: '',
    mother_phone: '',
    guardian_name: '',
    guardian_relation: '',
    guardian_phone: '',
    present_address: '',
    permanent_address: '',
    blood_group: '',
    medical_condition: '',
    declaration_accepted: false,
  })

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await studentApi.getMyProfile()
        setProfile(res.data)
      } catch (err) {
        showErrorToast(
          err.response?.data?.message || 'Failed to load student profile.'
        )
      } finally {
        setProfileLoading(false)
      }
    }

    loadProfile()
  }, [])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target

    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const startNewApplication = () => {
    setForm({
      father_name: application?.fatherName || '',
      father_phone: application?.fatherPhone || '',
      mother_name: application?.motherName || '',
      mother_phone: application?.motherPhone || '',
      guardian_name: application?.guardianName || '',
      guardian_relation: application?.guardianRelation || '',
      guardian_phone: application?.guardianPhone || '',
      present_address: application?.presentAddress || '',
      permanent_address: application?.permanentAddress || '',
      blood_group: application?.bloodGroup || '',
      medical_condition: application?.medicalCondition || '',
      declaration_accepted: false,
    })
    setShowApplicationForm(true)
  }

  const handleSubmitApplication = async (e) => {
    e.preventDefault()

    if (!form.declaration_accepted) {
      showErrorToast(
        'Please confirm that the provided information is true and correct.'
      )
      return
    }

    setSubmitting(true)

    try {
      const res = await studentApi.applyForSeat(form)

      showSuccessToast(
        res.data.message || 'Application submitted successfully.'
      )

      await refresh()
      setShowApplicationForm(false)
    } catch (err) {
      showErrorToast(
        err.response?.data?.message || 'Failed to submit application.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (loading || profileLoading) return <LoadingState />

  const showForm = !application || showApplicationForm
  const wasVacated =
    Boolean(application?.canReapply) &&
    application?.lastAllocation?.endAction === 'vacated'
  const currentStatus = wasVacated ? 'vacated' : application?.status

  return (
    <div className="space-y-6">
      <SectionBox
        title="Application "
        subtitle="Apply for a dorm seat and track your current application status."
      >
        {!showForm && application ? (
          <div className="space-y-6">
            <div className="bg-[#fdfafa] border border-[#f0eaea] rounded-2xl p-6 flex items-center justify-between">
              <div>
                <p className="text-sm text-[#888] mb-1">Current seat status</p>

                <h3 className="text-[30px] font-black text-[#1a1a1a] capitalize">
                  {currentStatus?.replaceAll('_', ' ')}
                </h3>
              </div>

              <StatusBadge status={currentStatus} />
            </div>

            {application.canReapply && (
              <div className="rounded-2xl border border-green-200 bg-green-50 p-5">
                <p className="text-sm font-black text-green-800">
                  You can submit a new seat application.
                </p>
                <p className="mt-2 text-sm leading-6 text-green-700">
                  {application.lastAllocation?.endAction === 'vacated'
                    ? 'Your previous allocation was vacated by the dorm administration.'
                    : 'Your previous application cycle has ended.'}
                </p>
                {application.lastAllocation?.endReason && (
                  <p className="mt-2 text-sm text-green-800">
                    <span className="font-bold">Reason:</span>{' '}
                    {application.lastAllocation.endReason}
                  </p>
                )}
                <button
                  type="button"
                  onClick={startNewApplication}
                  className="mt-4 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover"
                >
                  Apply Again
                </button>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <ReadOnlyInfo
                label="Application ID"
                value={application.applicationId || application.id}
              />

              <ReadOnlyInfo
                label="Applied at"
                value={formatDate(application.appliedAt || application.applied_at)}
              />

              {wasVacated && (
                <ReadOnlyInfo
                  label="Previous application status"
                  value={application.status}
                />
              )}
            </div>

            {application.rejectionReason && (
              <div className="bg-[#fdf0f1] border border-[#f2ccd1] rounded-xl p-4">
                <p className="text-sm font-bold text-primary mb-1">
                  Rejection reason
                </p>

                <p className="text-sm text-[#555]">
                  {application.rejectionReason}
                </p>
              </div>
            )}

            <div className="border-t border-[#f0eaea] pt-6">
              <h3 className="text-lg font-black text-[#1a1a1a] mb-4">
                Parent and Guardian Information
              </h3>

              <div className="grid grid-cols-2 gap-4">
                <ReadOnlyInfo
                  label="Father's Name"
                  value={application.fatherName}
                />

                <ReadOnlyInfo
                  label="Father's Phone"
                  value={application.fatherPhone}
                />

                <ReadOnlyInfo
                  label="Mother's Name"
                  value={application.motherName}
                />

                <ReadOnlyInfo
                  label="Mother's Phone"
                  value={application.motherPhone}
                />

                <ReadOnlyInfo
                  label="Guardian's Name"
                  value={application.guardianName}
                />

                <ReadOnlyInfo
                  label="Guardian Relation"
                  value={application.guardianRelation}
                />

                <ReadOnlyInfo
                  label="Guardian's Phone"
                  value={application.guardianPhone}
                />
              </div>
            </div>

            <div className="border-t border-[#f0eaea] pt-6">
              <h3 className="text-lg font-black text-[#1a1a1a] mb-4">
                Address and Medical Information
              </h3>

              <div className="grid grid-cols-1 gap-4">
                <ReadOnlyInfo
                  label="Present Address"
                  value={application.presentAddress}
                />

                <ReadOnlyInfo
                  label="Permanent Address"
                  value={application.permanentAddress}
                />

                <ReadOnlyInfo
                  label="Blood Group"
                  value={application.bloodGroup}
                />

                <ReadOnlyInfo
                  label="Medical Condition"
                  value={application.medicalCondition || 'None'}
                />
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmitApplication} className="space-y-6">
            {application && showApplicationForm && (
              <div className="flex flex-col gap-3 rounded-2xl border border-primary/20 bg-primary/5 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-black text-[#1a1a1a]">New application</p>
                  <p className="mt-1 text-sm text-[#666]">
                    Your previous information has been copied. Review it before submitting.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowApplicationForm(false)}
                  className="rounded-full border border-primary px-4 py-2 text-sm font-semibold text-primary transition hover:bg-white"
                >
                  Cancel
                </button>
              </div>
            )}

            <div>
              <h3 className="text-lg font-black text-[#1a1a1a] mb-4">
                Student Information
              </h3>

              <p className="text-sm text-[#888] mb-4">
                These details are taken from your student account and cannot be changed here.
              </p>

              <div className="grid grid-cols-2 gap-4">
                <ReadOnlyInfo label="Full Name" value={profile?.name} />
                <ReadOnlyInfo label="Registration Number" value={profile?.reg_number} />
                <ReadOnlyInfo label="Email" value={profile?.email} />
                <ReadOnlyInfo label="Department" value={profile?.department} />
                <ReadOnlyInfo label="Session" value={profile?.session} />
                <ReadOnlyInfo label="Phone Number" value={profile?.phone} />
              </div>
            </div>

            <div className="border-t border-[#f0eaea] pt-6">
              <h3 className="text-lg font-black text-[#1a1a1a] mb-4">
                Parent and Guardian Information
              </h3>

              <div className="grid grid-cols-2 gap-4">
                <InputField
                  label="Father's Name"
                  name="father_name"
                  value={form.father_name}
                  onChange={handleChange}
                />

                <InputField
                  label="Father's Phone Number"
                  name="father_phone"
                  value={form.father_phone}
                  onChange={handleChange}
                />

                <InputField
                  label="Mother's Name"
                  name="mother_name"
                  value={form.mother_name}
                  onChange={handleChange}
                />

                <InputField
                  label="Mother's Phone Number"
                  name="mother_phone"
                  value={form.mother_phone}
                  onChange={handleChange}
                />

                <InputField
                  label="Guardian's Name"
                  name="guardian_name"
                  value={form.guardian_name}
                  onChange={handleChange}
                />

                <InputField
                  label="Guardian's Relation"
                  name="guardian_relation"
                  value={form.guardian_relation}
                  onChange={handleChange}
                  placeholder="Example: Uncle, Aunt, Brother"
                />

                <InputField
                  label="Guardian's Phone Number"
                  name="guardian_phone"
                  value={form.guardian_phone}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="border-t border-[#f0eaea] pt-6">
              <h3 className="text-lg font-black text-[#1a1a1a] mb-4">
                Address and Medical Information
              </h3>

              <div className="grid grid-cols-1 gap-4">
                <TextAreaField
                  label="Present Address"
                  name="present_address"
                  value={form.present_address}
                  onChange={handleChange}
                />

                <TextAreaField
                  label="Permanent Address"
                  name="permanent_address"
                  value={form.permanent_address}
                  onChange={handleChange}
                />

                <InputField
                  label="Blood Group"
                  name="blood_group"
                  value={form.blood_group}
                  onChange={handleChange}
                  placeholder="Example: B+"
                />

                <TextAreaField
                  label="Medical Condition, if any"
                  name="medical_condition"
                  value={form.medical_condition}
                  onChange={handleChange}
                  required={false}
                  placeholder="Write None if there is no medical condition"
                />
              </div>
            </div>

            <div className="bg-[#fdfafa] border border-[#f0eaea] rounded-xl p-4">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="declaration_accepted"
                  checked={form.declaration_accepted}
                  onChange={handleChange}
                  className="mt-1"
                />

                <span className="text-sm text-[#555] leading-relaxed">
                  I confirm that the information provided in this application is true and correct.
                </span>
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover disabled:opacity-70 text-white rounded-full px-6 py-3 text-sm font-semibold transition-colors"
            >
              {submitting && <Loader2 size={15} className="animate-spin" />}
              Submit Application
            </button>
          </form>
        )}
      </SectionBox>
    </div>
  )
}