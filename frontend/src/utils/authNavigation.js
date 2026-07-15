export function getAuthenticatedRoute(user) {
    if(!user) return null

    if(user.is_default_password) {
        return '/change-password'
    }

    if(user.role==='admin') {
        return '/admin/dashboard'
    }

    return '/student/dashboard'
}