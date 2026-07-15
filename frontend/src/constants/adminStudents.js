export const studentManagementTabs = [
    { label: 'All Students', value: 'list' },
    { label: 'Enroll One Student', value: 'single' },
    { label: 'Bulk Enrollment', value: 'bulk' },
]

export const studentAccountTabs = [
    { label: 'All Accounts', value: 'all' },
    { label: 'Active', value: 'active' },
    { label: 'Inactive', value: 'inactive' },
]

export const initialStudentForm = {
    login_id: '',
    name: '',
    reg_number: '',
    email: '',
    department: '',
    session: '',
    phone: '',
}

export const requiredStudentFields = {
    login_id: 'Login ID',
    name: 'Name',
    reg_number: 'Registration Number',
    email: 'Email',
    department: 'Department',
    session: 'Session',
    phone: 'Phone',
}
